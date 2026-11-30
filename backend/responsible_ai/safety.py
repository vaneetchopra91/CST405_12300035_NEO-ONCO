def evaluate_safety(prediction_result: dict, disease_type: str = "brain_tumor") -> dict:
    """
    Evaluates the safety and reliability of the Brain Tumor model prediction.
    Implements a threshold-based rejection and clinical disclaimer system.
    """
    confidence = prediction_result.get("confidence", 0.0)
    
    # Base threshold for Brain Tumor MRI inference
    WARNING_THRESHOLD = 0.70
    
    safety_flag = False
    safety_message = None
    
    if confidence < WARNING_THRESHOLD:
        safety_flag = True
        safety_message = "Requires Human Review - Lower Confidence Score. Please consult a qualified neuro-radiologist."

    return {
        "safety_flag": safety_flag,
        "safety_message": safety_message,
        "disclaimer": "This system is an assistive clinical neuro-radiology tool and NOT a replacement for professional medical diagnosis. All predictions must be verified by a qualified healthcare professional."
    }
