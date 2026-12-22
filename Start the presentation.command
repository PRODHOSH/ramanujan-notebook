#!/bin/bash
# Double-click to run the finished site on this Mac. No internet needed.
cd "$(dirname "$0")/dist" || exit 1
(sleep 1; open "http://localhost:8722") &
echo "The Notebook is open at http://localhost:8722. Close this window to stop."
python3 -m http.server 8722 --bind 127.0.0.1
