# NeoOnco AI — Surrealist Neuro-Radiology & Brain Tumor Detection

NeoOnco AI is a specialized clinical neuro-radiology platform wrapped in a visual design system. It uses Deep Learning to detect Brain Tumors (Glioma, Meningioma, Pituitary, or No Tumor) from MRI scans, featuring Grad-CAM (Gradient-weighted Class Activation Mapping) for high-precision interpretability, responsible AI safety thresholds, and "Neo Onco AI" clinical assistant.

## Features
- **Brain Tumor Classification**: Convolutional neural network classification across Gliomas, Meningiomas, Pituitary tumors, and normal brain parenchyma.
- **Grad-CAM Saliency Visualizer**: Gradient-weighted class activation heatmaps overlaid on anatomical MRI slices.
- **Neo Onco AI**: Specialized clinical AI assistant for neuro-radiological interpretation and diagnostic guidance.
- **Responsible AI Mandate**: Automated safety calibration and clinical report synthesis.
- **Treatment Center Locator**: Geolocation and address search for nearby neuro-oncologists and neurosurgical facilities.
- **Diagnostic History**: Private client-side and server-backed scan history logs.

## Technologies Used
- **Frontend**: React 18, Vite, Lucide Icons, Custom Surrealist CSS System.
- **Backend**: FastAPI, Python 3, TensorFlow / Keras, OpenCV, Google Generative AI (Gemini).
- **Explainable AI**: Grad-CAM++.
