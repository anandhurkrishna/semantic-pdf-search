Semantic PDF Search



Semantic PDF Search is a web application that allows users to upload PDFs and search through them using semantic (meaning-based) search powered by Machine Learning and FAISS.



🚀 Features



Upload and process PDF files



Extract text and embeddings



Perform semantic search using FAISS



Backend: FastAPI (Python)



Frontend: React (Vite)





🗂 Project Structure



semantic-pdf-search/

│── backend/

│   ├── app/

│   │   ├── main.py           # FastAPI entrypoint

│   │   ├── utils.py          # Helper functions

│   │   └── static/frontend\_dist/ # Built React frontend

│   ├── data/                 # Sample PDFs

│   ├── requirements.txt      # Python dependencies

│   └── start.sh              # Start script for deployment

│

│── frontend/

│   ├── src/                  # React source code

│   ├── public/

│   ├── package.json          # Frontend dependencies

│   └── vite.config.js        # Vite config

│

└── README.md



⚙ Installation \& Setup



Backend (FastAPI)



cd backend

python -m venv venv

source venv/bin/activate   # (Linux/Mac)

venv\\Scripts\\activate      # (Windows)



pip install -r requirements.txt

uvicorn app.main:app --reload



Frontend (React + Vite)



cd frontend

npm install

npm run dev



Open http://localhost:5173 for frontend

Backend runs at http://127.0.0.1:8000



📦 Deployment



Backend can be deployed on Render/Heroku



Frontend can be hosted on Vercel/Netlify



Full app can be served with FastAPI static files





📄 Requirements



Python 3.9+



Node.js 18+



FAISS, PyPDF2, Transformers





🙌 Credits



Built by ANANDHU KRISHNAN R as part of AI/ML learning projects.

