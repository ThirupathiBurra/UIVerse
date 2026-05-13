import os
from crewai import LLM

llm = LLM(model="gemini-1.5-flash", api_key=os.environ.get("GOOGLE_API_KEY"))
print(llm.call([{"role": "user", "content": "Hello!"}]))
