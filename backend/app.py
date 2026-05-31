import os
import uuid
import tempfile
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import requests
from supabase import create_client, Client

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", os.getenv("FRONTEND_URL", "*")])

# Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

# Deepgram
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY")
DEEPGRAM_URL = "https://api.deepgram.com/v1/listen"


def verify_token(request):
    """Verify Supabase JWT token from Authorization header."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None, "Missing or invalid Authorization header"
    token = auth_header.split(" ")[1]
    try:
        user = supabase.auth.get_user(token)
        return user.user, None
    except Exception as e:
        return None, str(e)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "VoiceInk API"})


@app.route("/transcribe", methods=["POST"])
def transcribe():
    user, error = verify_token(request)
    if error:
        return jsonify({"error": "Unauthorized", "detail": error}), 401

    if "file" not in request.files:
        return jsonify({"error": "No audio file provided"}), 400

    audio_file = request.files["file"]
    if audio_file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    # Save temp file
    suffix = os.path.splitext(audio_file.filename)[1] or ".webm"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        audio_file.save(tmp.name)
        tmp_path = tmp.name

    try:
        # Read audio bytes
        with open(tmp_path, "rb") as f:
            audio_bytes = f.read()

        # Determine mimetype
        content_type = audio_file.content_type or "audio/webm"

        # Call Deepgram API
        headers = {
            "Authorization": f"Token {DEEPGRAM_API_KEY}",
            "Content-Type": content_type,
        }
        params = {
            "model": "nova-2",
            "smart_format": "true",
            "punctuate": "true",
            "language": "en-US",
        }

        resp = requests.post(
            DEEPGRAM_URL,
            headers=headers,
            params=params,
            data=audio_bytes,
            timeout=60,
        )
        resp.raise_for_status()
        dg_data = resp.json()

        transcript = (
            dg_data.get("results", {})
            .get("channels", [{}])[0]
            .get("alternatives", [{}])[0]
            .get("transcript", "")
        )
        confidence = (
            dg_data.get("results", {})
            .get("channels", [{}])[0]
            .get("alternatives", [{}])[0]
            .get("confidence", 0)
        )
        duration = dg_data.get("metadata", {}).get("duration", 0)

        if not transcript:
            return jsonify({"error": "No speech detected in audio"}), 422

        # Save to Supabase
        record = {
            "id": str(uuid.uuid4()),
            "user_id": user.id,
            "text": transcript,
            "confidence": round(confidence * 100, 1),
            "duration_seconds": round(duration, 1),
            "filename": audio_file.filename,
            "language": "en-US",
            "created_at": datetime.utcnow().isoformat(),
        }
        supabase.table("transcripts").insert(record).execute()

        return jsonify({
            "transcript": transcript,
            "confidence": record["confidence"],
            "duration": record["duration_seconds"],
            "id": record["id"],
        })

    except requests.exceptions.HTTPError as e:
        return jsonify({"error": f"Deepgram API error: {str(e)}"}), 502
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        os.unlink(tmp_path)


@app.route("/transcripts", methods=["GET"])
def get_transcripts():
    user, error = verify_token(request)
    if error:
        return jsonify({"error": "Unauthorized"}), 401

    try:
        result = (
            supabase.table("transcripts")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", desc=True)
            .limit(50)
            .execute()
        )
        return jsonify({"transcripts": result.data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/transcripts/<transcript_id>", methods=["GET"])
def get_transcript(transcript_id):
    user, error = verify_token(request)
    if error:
        return jsonify({"error": "Unauthorized"}), 401

    try:
        result = (
            supabase.table("transcripts")
            .select("*")
            .eq("id", transcript_id)
            .eq("user_id", user.id)
            .single()
            .execute()
        )
        return jsonify(result.data)
    except Exception as e:
        return jsonify({"error": str(e)}), 404


@app.route("/transcripts/<transcript_id>", methods=["DELETE"])
def delete_transcript(transcript_id):
    user, error = verify_token(request)
    if error:
        return jsonify({"error": "Unauthorized"}), 401

    try:
        supabase.table("transcripts").delete().eq("id", transcript_id).eq(
            "user_id", user.id
        ).execute()
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
