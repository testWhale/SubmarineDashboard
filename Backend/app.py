from flask import Flask, render_template, send_from_directory
from flask_cors import CORS
import os
import mimetypes

# Crucial: Ensures USDZ files are served with the correct header
mimetypes.add_type('model/vnd.usdz+zip', '.usdz')

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(BASE_DIR, "Frontend")

app = Flask(__name__, template_folder=FRONTEND_DIR, static_folder=FRONTEND_DIR)
CORS(app)

@app.route("/")
def index():
    return render_template("index.html")

@app.route('/Frontend/<path:filename>')
def serve_frontend(filename):
    return send_from_directory(FRONTEND_DIR, filename)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
