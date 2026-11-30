from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os
import shutil
import sys
import json
from datetime import datetime

# Ensure sys.path knows about backend root
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

HISTORY_FILE = "history_db.json"

def save_to_history(record_type, prediction, confidence, report, files, additional_data=None):
    history = []
    if os.path.exists(HISTORY_FILE):
        try:
            with open(HISTORY_FILE, "r") as f:
                history = json.load(f)
        except Exception:
            history = []
            
    record = {
        "id": str(datetime.now().timestamp()),
        "timestamp": datetime.now().isoformat(),
        "type": record_type,
        "prediction": prediction,
        "confidence": confidence,
        "report": report,
        "files": files,
        "additional_data": additional_data or {}
    }
    history.insert(0, record)
    
    with open(HISTORY_FILE, "w") as f:
        json.dump(history, f, indent=4)
    return record


# Brain Tumor ML Pipeline
import ml_pipeline

# Responsible AI modules
from responsible_ai.safety import evaluate_safety

from llm_service import generate_diagnostic_report, chat_with_patient, get_api_key

app = FastAPI(title="NeoOnco AI — Surrealist Neuro-Oncology API")

@app.on_event("startup")
async def startup_event():
    key = get_api_key()
    if key:
        masked = key[:6] + "..." + key[-4:] if len(key) > 10 else "***"
        print(f"\n[NeoOnco AI] Gemini API key detected ({masked}). Generative neuro-oncology chat is ONLINE.\n")
    else:
        print("\n[NeoOnco AI] Notice: No GEMINI_API_KEY detected in .env. Assistant running in dynamic clinical fallback mode.\n")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
os.makedirs("results", exist_ok=True)

app.mount("/static", StaticFiles(directory="results"), name="static")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
async def root():
    return {
        "status": "online",
        "message": "NeoOnco AI — Surrealist Neuro-Radiology Backend is running!",
        "frontend_url": "http://localhost:5173",
        "docs_url": "http://localhost:8000/docs"
    }

@app.post("/upload")
async def upload_mri(files: List[UploadFile] = File(...)):
    """Brain Tumor MRI Pipeline with Grad-CAM visualization."""
    files_to_cleanup = []
    try:
        results = []
        for file in files:
            file_path = f"uploads/{file.filename}"
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            files_to_cleanup.append(file_path)
            
            ml_results = ml_pipeline.process_mri_scan(file_path)
            results.append(ml_results)
            
        if not results:
            return JSONResponse(status_code=400, content={"status": "error", "message": "No MRI scan files provided."})
            
        aggregated_pred = max(results, key=lambda x: x['confidence'])
        
        safety_data = evaluate_safety(aggregated_pred, disease_type="brain_tumor")
        llm_report = generate_diagnostic_report(aggregated_pred)
        
        # Save to backend history
        saved_record = save_to_history(
            record_type="brain_tumor",
            prediction=aggregated_pred['prediction'],
            confidence=aggregated_pred['confidence'],
            report=llm_report,
            files=files_to_cleanup,
            additional_data={"ml_results": results, "responsible_ai": safety_data}
        )
        
        return JSONResponse(content={
            "status": "success",
            "data": {
                "ml_results": results,
                "aggregated_prediction": aggregated_pred['prediction'],
                "aggregated_confidence": aggregated_pred['confidence'],
                "report": llm_report,
                "responsible_ai": safety_data,
                "history_id": saved_record["id"]
            }
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = None
    hasImage: bool = False

@app.post("/chat")
async def chat_endpoint(req: ChatRequest):
    """Neo Onco AI Clinical Conversational Assistant."""
    try:
        response = chat_with_patient(req.message, req.history, req.hasImage)
        return {"status": "success", "reply": response}
    except Exception as e:
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})

@app.get("/history")
async def get_history():
    """Retrieve saved Brain Tumor scans and history."""
    try:
        if os.path.exists(HISTORY_FILE):
            with open(HISTORY_FILE, "r") as f:
                history = json.load(f)
            # Return brain_tumor records
            brain_history = [h for h in history if h.get("type") in ["brain_tumor", None]]
            return JSONResponse(content={"status": "success", "data": brain_history})
        return JSONResponse(content={"status": "success", "data": []})
    except Exception as e:
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
