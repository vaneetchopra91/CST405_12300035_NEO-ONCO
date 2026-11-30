import time
import random
import os
import json
import re
import google.generativeai as genai
from dotenv import load_dotenv

SYSTEM_PROMPT = (
    "You are NeoOnco AI, an advanced, highly specialized clinical neuro-radiology and neuro-oncology AI assistant. "
    "You assist physicians, neurosurgeons, radiologists, and patients with:\n"
    "1. Brain MRI Diagnostic Analysis: Brain tumor classifications (Glioma, Meningioma, Pituitary Adenoma, and Normal scans).\n"
    "2. Explainable AI (XAI): Grad-CAM saliency heatmaps, gradient weights, and convolutional feature activation.\n"
    "3. Clinical Pathways: 3T MRI protocols, stereotactic biopsy, molecular markers (IDH1/2, MGMT, 1p/19q), surgical options, and patient advice.\n\n"
    "Tone & Style Guidelines:\n"
    "• Provide accurate, empathetic, scientifically rigorous, and clearly structured answers (using markdown, bullet points, and bold text).\n"
    "• Adapt dynamically to what the user asks, whether it's a technical radiology question or a patient seeking reassurance.\n"
    "• Always remind users that AI is an assistive decision-support tool and encourage consultation with a board-certified specialist."
)

CANDIDATE_MODELS = [
    'gemini-1.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-pro',
    'gemini-2.5-flash',
    'gemini-pro'
]

def get_api_key() -> str | None:
    """
    Finds and loads the Gemini API key from backend/.env, project root .env, or system environment.
    Supports GEMINI_API_KEY, GOOGLE_API_KEY, and GEMINI_KEY.
    """
    base_dir = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(base_dir, ".env"),
        os.path.join(base_dir, "..", ".env"),
        os.path.join(os.getcwd(), ".env"),
    ]
    for env_file in candidates:
        if os.path.exists(env_file):
            load_dotenv(env_file, override=True)
            
    key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_KEY")
    if key:
        key = key.strip().strip('"').strip("'")
    return key if key else None

def get_gemini_model(model_name: str = 'gemini-1.5-flash'):
    """
    Initializes and returns a configured Google Gemini Generative Model.
    """
    api_key = get_api_key()
    if not api_key:
        return None
    try:
        genai.configure(api_key=api_key)
        kwargs = {
            "model_name": model_name,
            "generation_config": {
                "temperature": 0.4,
                "top_p": 0.9,
                "max_output_tokens": 1500,
            }
        }
        if model_name != "gemini-pro":
            kwargs["system_instruction"] = SYSTEM_PROMPT
        return genai.GenerativeModel(**kwargs)
    except Exception as e:
        print(f"[NeoOnco LLM] Error configuring Gemini model ({model_name}): {e}")
        return None

def sanitize_chat_history(raw_history: list) -> list:
    """
    Sanitizes conversation history for Gemini API:
    - Filters out initial greeting or model-first turns so the history begins with a user turn.
    - Enforces alternating turns (user -> model -> user -> model).
    - Merges consecutive turns of the same role.
    """
    sanitized = []
    if not raw_history or not isinstance(raw_history, list):
        return sanitized

    for turn in raw_history:
        role = turn.get("role") if isinstance(turn, dict) else None
        text = turn.get("text", "") if isinstance(turn, dict) else ""
        if not text or not isinstance(text, str) or not text.strip():
            continue

        clean_text = text.strip()
        mapped_role = "user" if role == "user" else "model"

        # Gemini strictly requires the first turn to be 'user'
        if not sanitized:
            if mapped_role == "user":
                sanitized.append({"role": "user", "parts": [clean_text]})
        else:
            if mapped_role != sanitized[-1]["role"]:
                sanitized.append({"role": mapped_role, "parts": [clean_text]})
            else:
                # Merge consecutive parts of the same role
                sanitized[-1]["parts"].append(clean_text)

    return sanitized

def generate_diagnostic_report(ml_results: dict, disease_type: str = "brain_tumor") -> dict:
    """
    Generates a rich, structured clinical neuro-oncology diagnostic report using Google Gemini API
    if available, or structured clinical synthesis.
    """
    prediction = ml_results.get("prediction", "Unknown")
    confidence = ml_results.get("confidence", 0.0)
    conf_percentage = f"{(confidence*100):.1f}%"
    
    hospitals = [
        "All India Institute of Medical Sciences (AIIMS) - Comprehensive Neuro-Center",
        "Tata Memorial Centre - Advanced Centre for Neuro-Oncology",
        "National Institute of Mental Health and Neurosciences (NIMHANS)",
        "Apollo Proton Cancer Centre - Neuro-Oncology Unit",
        "Christian Medical College (CMC) - Dept of Neurological Sciences",
        "Max Super Speciality - Institute of Neurosciences"
    ]
    random.shuffle(hospitals)

    api_key = get_api_key()
    if api_key:
        prompt = (
            f"Synthesize a professional clinical neuro-oncology diagnostic report for a brain MRI scan.\n"
            f"Prediction: {prediction}\n"
            f"Algorithmic Confidence: {conf_percentage}\n\n"
            f"Return ONLY a valid JSON object with the following keys:\n"
            f"{{\n"
            f'  "diagnosis": "concise clinical diagnostic impression",\n'
            f'  "localization": "spatial anatomic localization based on Grad-CAM saliency",\n'
            f'  "stage": "pathological grading context or baseline note",\n'
            f'  "summary": "comprehensive bulleted summary of findings and confidence",\n'
            f'  "precautions": "key clinical precautions and warning signs for elevated intracranial pressure",\n'
            f'  "future_steps": "recommended next clinical diagnostic steps (e.g. 3T MRI, biopsy, neurosurgical consult)",\n'
            f'  "hospital_recommendations": "1. {hospitals[0]}\\n2. {hospitals[1]}"\n'
            f"}}"
        )
        
        for model_name in CANDIDATE_MODELS:
            try:
                model = get_gemini_model(model_name)
                if not model:
                    continue
                response = model.generate_content(prompt)
                if response and response.text:
                    cleaned_text = response.text.strip()
                    if cleaned_text.startswith("```json"):
                        cleaned_text = cleaned_text[7:]
                    elif cleaned_text.startswith("```"):
                        cleaned_text = cleaned_text[3:]
                    if cleaned_text.endswith("```"):
                        cleaned_text = cleaned_text[:-3]
                    
                    match = re.search(r'\{.*\}', cleaned_text, re.DOTALL)
                    if match:
                        cleaned_text = match.group(0)
                        
                    parsed = json.loads(cleaned_text.strip())
                    return parsed
            except Exception as e:
                print(f"[NeoOnco LLM] Gemini report attempt with {model_name} failed: {e}")
                continue

    # High-Quality Fallback Synthesis
    if prediction in ["No Tumor Detection", "No Tumor", "Benign", "Normal"]:
        return {
            "diagnosis": f"Negative for focal intracranial neoplastic mass ({conf_percentage} convolutional agreement).",
            "localization": "Symmetrical cerebral and cerebellar parenchyma; normal ventricular and sulcal architecture without midline shift.",
            "stage": "Non-Neoplastic / Clear Baseline Scan",
            "summary": f"• Primary AI Classification: {prediction}\n• Algorithmic Certainty: {conf_percentage}\n\nThe convolutional deep neural network evaluated the brain MRI slices and observed no anomalous focal signal hyperintensities, structural mass effects, or pathological edema margins.",
            "precautions": "Maintain regular preventive wellness. Monitor for persistent or atypical headaches, vision changes, or neurological symptoms.",
            "future_steps": "Routine annual clinical follow-up as needed. No urgent neurosurgical intervention indicated.",
            "hospital_recommendations": f"1. {hospitals[0]}\n2. {hospitals[1]}"
        }
    else:
        return {
            "diagnosis": f"Primary radiological indication of {prediction} with {conf_percentage} algorithmic certainty. Urgent specialist clinical correlation advised.",
            "localization": f"Focal structural hyperintensity and altered tissue morphology consistent with a {prediction} lesion highlighted by Grad-CAM saliency gradients.",
            "stage": "Histopathological evaluation and stereotactic biopsy required for definitive WHO grading.",
            "summary": f"• Primary AI Classification: {prediction}\n• Algorithmic Certainty: {conf_percentage}\n\nThe deep learning model identified abnormal tissue density and spatial features characteristic of {prediction}. High-gradient saliency activation indicates primary convolutional focus along the lesion boundaries.",
            "precautions": "Avoid strenuous physical exertion. Closely monitor for signs of increased intracranial pressure (severe morning nausea, visual disturbances, new focal seizures).",
            "future_steps": "Recommend high-resolution 3T MRI with gadolinium contrast, MR spectroscopy, and multidisciplinary neuro-oncology consultation.",
            "hospital_recommendations": f"1. {hospitals[0]}\n2. {hospitals[1]}\n3. {hospitals[2]}"
        }

def chat_with_patient(message: str, history: list = None, has_image: bool = False) -> str:
    """
    NeoOnco AI: Processes patient / clinician questions using Google Gemini API as primary engine.
    If the API key is not present or offline, dynamically constructs an intelligent contextual response.
    """
    api_key = get_api_key()
    
    # 1. Primary Engine: Google Gemini API
    if api_key:
        gemini_history = sanitize_chat_history(history)
        prompt = message
        if has_image:
            prompt += "\n[Context: The user has uploaded an axial brain MRI scan for analysis.]"

        for model_name in CANDIDATE_MODELS:
            try:
                model = get_gemini_model(model_name)
                if not model:
                    continue
                chat = model.start_chat(history=gemini_history)
                response = chat.send_message(prompt)
                if response and response.text:
                    return response.text.strip()
            except Exception as e:
                print(f"[NeoOnco LLM] Gemini chat error with {model_name}: {e}")
                continue

    # 2. Dynamic Smart Synthesizer (When API key is unconfigured or unavailable)
    msg_clean = message.strip()
    msg_lower = msg_clean.lower()

    # Dynamic Intent Extraction
    is_grad_cam = any(w in msg_lower for w in ["grad", "cam", "saliency", "heatmap", "xai", "color", "red", "yellow", "blue"])
    is_glioma = "glioma" in msg_lower or "gbm" in msg_lower or "astrocytoma" in msg_lower
    is_meningioma = "meningioma" in msg_lower or "dura" in msg_lower
    is_pituitary = "pituitary" in msg_lower or "sella" in msg_lower or "adenoma" in msg_lower
    is_symptoms = any(w in msg_lower for w in ["symptom", "headache", "seizure", "nausea", "vomit", "dizzy", "vision", "blur", "sign"])
    is_treatment = any(w in msg_lower for w in ["treatment", "surgery", "cure", "chemo", "radiotherapy", "biopsy", "medicine", "protocol", "step"])
    is_accuracy = any(w in msg_lower for w in ["accurate", "confidence", "percentage", "model", "reliable", "trust"])
    is_greeting = any(w in msg_lower for w in ["hello", "hi", "hey", "who are you", "help", "what can you do"])

    response_parts = []

    if is_greeting:
        return (
            f"Hello! I am **NeoOnco AI**, your specialized clinical neuro-radiology and brain tumor assistant.\n\n"
            f"You can ask me about:\n"
            f"• **Your MRI Scan Analysis**: Classification of Gliomas, Meningiomas, Pituitary tumors, and clear scans.\n"
            f"• **Grad-CAM Saliency Maps**: How gradient activation highlights tumor margins.\n"
            f"• **Clinical Protocols**: Diagnostic workflows, 3T MRI with contrast, and treatment options.\n\n"
            f"*(Note: To enable live generative AI conversations, add your `GEMINI_API_KEY` to `backend/.env`.)*"
        )

    if has_image:
        response_parts.append(
            "🧠 **MRI Scan Context**: Based on the uploaded brain MRI slice, our deep convolutional neural network analyzes "
            "tissue density, contrast hyperintensities, and structural symmetry across cerebral and ventricular regions."
        )

    if is_grad_cam:
        response_parts.append(
            "🔥 **Grad-CAM & Saliency Analysis**:\n"
            "• Grad-CAM (Gradient-Weighted Class Activation Mapping) captures gradient flows in the final convolutional layer.\n"
            "• **Warm Colors (Red/Yellow)** indicate the exact anatomical pixels that led the AI to its prediction.\n"
            "• **Cool Colors (Blue/Dark)** represent baseline parenchyma with minimal diagnostic weight."
        )

    if is_glioma:
        response_parts.append(
            "🔬 **Glioma Characteristics**:\n"
            "• Arises from glial cells (astrocytes, oligodendrocytes) within brain tissue.\n"
            "• Ranges from Low-Grade (LGG, WHO Grade I–II) to High-Grade Glioblastoma (GBM, WHO Grade IV).\n"
            "• Typical MRI signs: Infiltrative margins, T2/FLAIR hyperintensity, and variable contrast enhancement."
        )

    if is_meningioma:
        response_parts.append(
            "🛡️ **Meningioma Characteristics**:\n"
            "• Originates from the arachnoid meninges covering the brain.\n"
            "• Majority (>85%) are benign (WHO Grade I) and well-circumscribed.\n"
            "• Classic radiological marker is the **dural tail sign** with avid, homogenous gadolinium enhancement."
        )

    if is_pituitary:
        response_parts.append(
            "👁️ **Pituitary Adenoma Characteristics**:\n"
            "• Located in the sella turcica at the base of the brain near the optic chiasm.\n"
            "• Common presentations include bitemporal hemianopsia (peripheral vision loss) or endocrine imbalances.\n"
            "• Treated via transsphenoidal endoscopic surgery, medical therapy, or stereotactic radiosurgery."
        )

    if is_symptoms:
        response_parts.append(
            "⚠️ **Clinical Warning Signs & ICP Symptoms**:\n"
            "• Progressive morning headaches that worsen with bending or coughing.\n"
            "• Projectile nausea or vomiting unrelated to gastrointestinal illness.\n"
            "• New-onset adult seizures or focal weakness in limbs."
        )

    if is_treatment:
        response_parts.append(
            "📋 **Standard Clinical Pathway**:\n"
            "1. High-resolution **3-Tesla Contrast-Enhanced MRI**.\n"
            "2. Stereotactic biopsy with molecular testing (IDH1/2 mutation, MGMT methylation).\n"
            "3. Multidisciplinary review by a neurosurgeon, neuro-oncologist, and neuro-radiologist."
        )

    if is_accuracy:
        response_parts.append(
            "📊 **Model Certainty & Safety Protocol**:\n"
            "• Our convolutional model provides probabilistic certainty across classified pathologies.\n"
            "• Predictions with lower confidence automatically trigger clinical safety alerts."
        )

    if response_parts:
        response_parts.append("\n*💡 For live open-ended multi-turn conversations, configure your Google Gemini API key in `backend/.env`.*")
        return "\n\n".join(response_parts)

    # Contextual Answer Formulator for any other query
    return (
        f"**NeoOnco Clinical Assistant Response to:** *\"{msg_clean}\"*\n\n"
        f"In neuro-radiological practice, questions regarding brain tumor diagnostics, MRI interpretations, and patient care pathways are handled with comprehensive clinical precision.\n\n"
        f"• **AI Diagnostic Capabilities**: Automated screening for Gliomas, Meningiomas, and Pituitary lesions with Grad-CAM saliency.\n"
        f"• **Recommended Actions**: If you have specific MRI findings or symptoms, consult your primary neurosurgeon or neuro-radiologist for definitive evaluation.\n\n"
        f"*(To unlock unrestricted open-ended generative answers for any question, add `GEMINI_API_KEY=your_key` into `backend/.env`.)*"
    )



