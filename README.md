# BRD Assist

A Business Requirements Document (BRD) assistant application with a Python Flask backend and React frontend.

## Project Structure

-   `brd-assist-backend/` - Python Flask API server
-   `brd-assist-frontend/` - React web application
-   `brd_env/` - Python virtual environment

## Prerequisites

-   Python 3.7+
-   Node.js 14+ and npm
-   Git

## Getting Started

### Backend Setup (Python Flask)

1. **Navigate to the backend directory:**

    ```bash
    cd brd-assist-backend
    ```

2. **Create and activate virtual environment:**

    ```bash
    # Create virtual environment
    python -m venv venv

    # Activate virtual environment
    # On Windows:
    venv\Scripts\activate
    # On macOS/Linux:
    source venv/bin/activate
    ```

3. **Install Python dependencies:**

    ```bash
    pip install -r requirements.txt
    ```

4. **Set up environment variables:**
   Create a `.env` file in the backend directory with necessary configurations:

    ```
    FLASK_APP=app_2.py
    FLASK_ENV=development
    OPENAI_API_KEY=your_openai_api_key_here
    ```

5. **Run the backend server:**
    ```bash
    python app_2.py
    ```
    The backend will be available at `http://localhost:5000`

### Frontend Setup (React)

1. **Navigate to the frontend directory:**

    ```bash
    cd brd-assist-frontend
    ```

2. **Install Node.js dependencies:**

    ```bash
    npm install
    ```

3. **Start the development server:**
    ```bash
    npm start
    ```
    The frontend will be available at `http://localhost:3000`

## Running Both Services

1. **Terminal 1 - Backend:**

    ```bash
    cd brd-assist-backend
    venv\Scripts\activate  # Windows
    python app_2.py
    ```

2. **Terminal 2 - Frontend:**
    ```bash
    cd brd-assist-frontend
    npm start
    ```

<!--
## API Endpoints

The backend provides the following main endpoints:
- `GET /` - Health check
- `POST /api/generate-brd` - Generate BRD content
- Additional endpoints as defined in `app_2.py`

## Technologies Used

### Backend
- Python Flask
- OpenAI API
- LangChain
- PDF processing libraries
- CORS support

### Frontend
- React 18
- Axios for API calls
- Syncfusion Document Editor
- React Router
- Lucide React icons

# Getting Started
TODO: Guide users through getting your code up and running on their own system. In this section you can talk about:
1.	Installation process
2.	Software dependencies
3.	Latest releases
4.	API references

# Build and Test
TODO: Describe and show how to build your code and run the tests.

# Contribute
TODO: Explain how other users and developers can contribute to make your code better.

If you want to learn more about creating good readme files then refer the following [guidelines](https://docs.microsoft.com/en-us/azure/devops/repos/git/create-a-readme?view=azure-devops). You can also seek inspiration from the below readme files:
- [ASP.NET Core](https://github.com/aspnet/Home)
- [Visual Studio Code](https://github.com/Microsoft/vscode)
- [Chakra Core](https://github.com/Microsoft/ChakraCore) -->
