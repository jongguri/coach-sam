FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY agent.py .
# 턴 감지·VAD 모델 파일을 이미지에 미리 받아 둬요(통화 시작이 빨라져요).
RUN python agent.py download-files

CMD ["python", "agent.py", "start"]
