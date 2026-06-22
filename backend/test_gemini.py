import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.schema import HumanMessage

# Make sure your API key is set in the environment
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise ValueError("Google API key not found. Please set GOOGLE_API_KEY environment variable.")

# Initialize the Gemini model (Gemini 1.5 Pro)
llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=api_key)

# Test message
response = llm.invoke([HumanMessage(content="Hey Gemini, say hello in a cool way!")])

print("🧠 Gemini Response:")
print(response.content)
