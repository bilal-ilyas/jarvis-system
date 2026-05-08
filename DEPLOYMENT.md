# Deployment and Setup Guide for JARVIS

## 1. Oracle Cloud Free Tier Setup
- **Create Account**: Sign up at oracle.com/cloud/free.
- **Instance Creation**:
  - Choose **Always Free** eligible instances (Ideally Ampere A1 Compute with 24GB RAM).
  - OS: Oracle Linux or Ubuntu.
  - Open Ports: 8000 (Brain), 3000 (Frontend).
- **Docker Installation**:
  ```bash
  sudo apt-get update
  sudo apt-get install docker.io docker-compose -y
  ```

## 2. ElevenLabs Voice Integration
- Sign up at elevenlabs.io.
- **Get JARVIS Voice**:
  - Go to Voice Lab -> Voice Design.
  - Look for "Jarvis" in the community gallery or clone your own.
- **API Key**: Copy your API key to `.env` in `central_brain`.

## 3. Local Satellite (Windows 11)
- Install Python 3.11+.
- Install NVIDIA CUDA Toolkit for RTX 3060.
- Run `pip install -r requirements.txt`.
- Set `ENCRYPTION_KEY` and `BACKEND_WS_URL`.

## 4. Launching the System
1. **Cloud**: `docker-compose up -d`.
2. **Local**: `python app/main.py` in `local_satellite`.
3. **Frontend**: Access via `http://<your-ip>:3000`.

## 5. Security & Encryption
- Ensure you set a strong `MASTER_PASSWORD`.
- The `ENCRYPTION_KEY` must be identical on the Central Brain and Local Satellite.
