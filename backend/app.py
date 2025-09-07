from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)  # allows React frontend to fetch data

# Path to songs folder
MUSIC_FOLDER = os.path.join(os.getcwd(), "songs")

# Route: get list of all songs
@app.route("/songs", methods=["GET"])
def list_songs():
    songs = [f for f in os.listdir(MUSIC_FOLDER) if f.endswith(".mp3")]
    return jsonify(songs)

# Route: get a single song file
@app.route("/songs/<filename>", methods=["GET"])
def get_song(filename):
    return send_from_directory(MUSIC_FOLDER, filename)

if __name__ == "__main__":
    app.run(debug=True)
