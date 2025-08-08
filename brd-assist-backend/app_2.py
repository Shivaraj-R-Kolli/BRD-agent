
from langchain.llms import AzureOpenAI
from flask import Flask, request, jsonify,send_file
from werkzeug.utils import secure_filename
import openai
import os
from langchain.chat_models import ChatOpenAI, PromptLayerChatOpenAI
from langchain.document_loaders import PyPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.embeddings import OpenAIEmbeddings, HuggingFaceEmbeddings
from langchain.vectorstores import FAISS,Chroma
import pdb
from langchain import PromptTemplate
from flask_cors import CORS
from langchain.docstore.document import Document
import pdb
from langchain.chains import RetrievalQA
import json
import fitz
import pdf2image
import pytesseract
from pytesseract import Output, TesseractError
from langchain.docstore.document import Document
import pickle
from langchain.document_loaders import TextLoader
import pandas as pd
import time

# from docx import Document
from langchain.schema import Document as LangDocument

from docx import Document



# Azure credentials
os.environ["OPENAI_API_TYPE"] = "azure"
os.environ["OPENAI_API_KEY"] = "ff5c162dc9014c8a805282f48ee91977"
os.environ["OPEN_API_VERSION"] = "2023-09-01-preview"
# pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
app = Flask(__name__)
CORS(app, resources={
    r"/update-prompts": {"origins": ["http://localhost:3000", "https://brdgene-ath0g6hcd8atcegr.eastus-01.azurewebsites.net"]},
    r"/upload*": {"origins": ["http://localhost:3000","https://brdgene-ath0g6hcd8atcegr.eastus-01.azurewebsites.net"]},
    r"/pdfs/*": {"origins": ["http://localhost:3000","https://brdgene-ath0g6hcd8atcegr.eastus-01.azurewebsites.net/"]},
    r"/generated-prompts*": {"origins": ["http://localhost:3000","https://brdgene-ath0g6hcd8atcegr.eastus-01.azurewebsites.net"]}
})
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER']= UPLOAD_FOLDER
openai.api_type = "azure"
openai.api_version = "2023-09-01-preview" 
openai.api_key = os.environ["OPENAI_API_KEY"]
openai.api_base = "https://auxoopenaiservice.openai.azure.com/"


def get_embeddings(name = "OpenAI"):

    if name =="HuggingFace":
        embeddings = HuggingFaceEmbeddings(
            model_name = "sentence-transformers/all-MiniLM-L6-v2",
            model_kwargs={'device': 'cpu'})
    elif name =="OpenAI":
        embeddings = OpenAIEmbeddings(
            openai_api_base = "https://auxoopenaiservice.openai.azure.com/",
            openai_api_type='azure',
            engine="gpt-4o-mini",
            model_name="gpt-4o-mini",
            openai_api_key = os.environ["OPENAI_API_KEY"],
            chunk_size=3
            )
    return embeddings

"""
def process_files_in_folder(config_folder):

    # Initialize dictionaries to store the content
    text_files_content = {}
    docx_files_content = {}

    # Iterate through all files in the folder
    for file_name in os.listdir(config_folder):
        file_path = os.path.join(config_folder, file_name)

        # Check if it's a .txt file
        if file_name.endswith('.txt'):
            try:
                text_files_content[file_name] = file_path # Replace with your actual text processing function
            except Exception as e:
                print(f"Error processing {file_name}: {e}")

        # Check if it's a .docx file
        elif file_name.endswith('.docx'):
            try:
                docx_files_content[file_name] = file_path  # Replace with your actual docx processing function
            except Exception as e:
                print(f"Error processing {file_name}: {e}")

    return text_files_content, docx_files_content """


def process_files_in_folder(file_path):
    #pdb.set_trace()
    # Initialize dictionaries to store the content
    text_files_content = {}
    docx_files_content = {}

    print(f"num of docs in file_path is {len(file_path)}")
    # Iterate through all files in the folder
    for file_name,path in file_path.items():


        # Check if it's a .txt file
        if path.endswith('.txt'):
            try:
                text_files_content[file_name] = path # Replace with your actual text processing function
            except Exception as e:
                print(f"Error processing {file_name}: {e}")

        # Check if it's a .docx file
        elif path.endswith(('.docx', '.pdf')):
            try:
                docx_files_content[file_name] = path  # Replace with your actual docx processing function
            except Exception as e:
                print(f"Error processing {file_name}: {e}")

    return text_files_content, docx_files_content



# Function to print the result in a structured format
def print_result(result_list):
    for idx, section in enumerate(result_list, start=1):
        print(f"--- Section {idx} ---")
        print(section.strip())  # Strip removes unnecessary leading/trailing whitespaces
        print("\n")  # Add a blank line between sections for readability



def check_for_scanned_copy(file_path):
    
    doc = fitz.open(file_path)

    total_pages = 0
    page_content = []

    for page_num, page in enumerate(doc):
        
        if page.get_text()!="":
            page_content.extend(page.get_text().split())
        
        total_pages = total_pages+1

    #pdb.set_trace()

    if len(page_content)/total_pages<= 50:
        return "scanned"
    else:
        return "not scanned"

def extract_text_from_docx(docx_path):
    doc = Document(docx_path)  # This opens the .docx file using python-docx
    docx_text = ""
    for paragraph in doc.paragraphs:
        docx_text += paragraph.text + "\n"
    return docx_text


def extract_text_from_txt(txt_path):
    try:
        with open(txt_path, 'r', encoding='utf-8') as file:
            return file.read()
    except UnicodeDecodeError:
        with open(txt_path, 'r', encoding='latin-1') as file:
            return file.read()


def get_pdf_to_text(pdf_path):

    check = check_for_scanned_copy(pdf_path)
    
    if check =="not scanned":
        file_extension = os.path.splitext(pdf_path)[1].lower()
        if file_extension == '.pdf':
            print(f"Processing PDF: {pdf_path}")

            # Convert the PDF into embeddings and store it in the vector DB
            loader = PyPDFLoader(pdf_path)
            pages = loader.load_and_split()
            document = loader.load()

    # If the file is a DOCX
        elif file_extension == '.docx':
            print(f"Processing DOCX: {pdf_path}")

            # Extract text from the DOCX file
            docx_text = extract_text_from_docx(pdf_path)
            # print(docx_text)

            # Convert the extracted text into a Document format that can be processed
            document = [LangDocument(page_content=docx_text, metadata={"source": pdf_path})]

        elif file_extension == '.txt':
            print(f"Processing TXT: {pdf_path}")

            # Extract text from the TXT file
            txt_text = extract_text_from_txt(pdf_path)
            # Convert the extracted text into a Document format
            document = [LangDocument(page_content=txt_text, metadata={"source": pdf_path})]
            # print(document)
            # print(document)
    
        #Convert the pdf into embeddings and store it in the vectordb
        # loader = PyPDFLoader(pdf_path)
        # pages = loader.load_and_split()
        # document = loader.load()
        splitter = RecursiveCharacterTextSplitter(chunk_size = 2000,
                                          chunk_overlap=200)

        texts = splitter.split_documents(document)

    else:
        images = pdf2image.convert_from_path(pdf_path)

        final_txt = ""

        for pil_img in images:
            
            ocr_dict = pytesseract.image_to_string(pil_img, 
                    lang='eng',output_type=Output.DICT)
        
            temp_txt = "".join(ocr_dict['text'])

            final_txt = final_txt + "\n" + temp_txt

        if not os.path.exists("./OCR Outputs"):
            os.mkdir("./OCR Outputs")

        pdf_name = pdf_path.split('/')[-1]
        pdf_name = pdf_name.strip('.pdf')
        with open( './OCR Outputs/'+pdf_name+'.txt', 'w' ) as f:
            f.write(final_txt)
            
        #pdb.set_trace()
        loader = TextLoader('./OCR Outputs/'+pdf_name+'.txt')
        document = loader.load()
        splitter = RecursiveCharacterTextSplitter(chunk_size = 2000,
                                          chunk_overlap=50)

        texts = splitter.split_documents(document)

    return texts


def load_into_vectordb(texts, embeddings,pdf_name,vectordb_name = "FAISS"):
    #print(texts)

    pdf_name = pdf_name.strip('.pdf')

    if not os.path.exists("./Vector Store"):
        os.mkdir("./Vector Store")

    if vectordb_name == "chroma":
        if not os.path.exists("./Vector Store/Chroma_"+pdf_name):
            os.mkdir("./Vector Store/Chroma_"+pdf_name)

        db = Chroma.from_documents(texts, embeddings, persist_directory = "./Chroma_"+pdf_name)
        
    elif vectordb_name =="FAISS":
        directory_path = os.path.join("Vector Store", f"{vectordb_name}_{pdf_name}")
        if not os.path.exists(directory_path):
            os.makedirs(directory_path)
        db = FAISS.from_documents(texts, embeddings)

    # Now pass the documents to FAISS
        # db = FAISS.from_documents(documents, embeddings)

        # db = FAISS.from_documents(texts, embeddings)

        db.save_local(directory_path)

    return db


def get_prompt_template():

    # template = """This is the bussiness requirement document and solution design document, use this information to answer the following question
        
    #     Context: {context}
    #     Question: {question}
    #     Only return the helpful answer below and nothing else.
    #     Helpful answer:
    #     """
     template = """
You are an expert business system analyst, skilled at crafting clear, concise Business Requirement Documents (BRDs) across diverse domains. You will be provided with the project scope and meeting transcripts relevant to a given initiative.
 
Context: {context}
Question: {question}
 
Only return the helpful answer below and nothing else.
Helpful answer:
"""
     return template


def get_model():
    llm = ChatOpenAI(engine="gpt-4o-mini",model_name="gpt-4o-mini",
                    temperature = 0.01,seed=42)
    return llm

def get_prompts_brd():

    file_ = open('./Config_files_2/prompts_list_brd_create.json')

    prompt_dictionary = json.load(file_)

    return prompt_dictionary

def get_prompts_dictionary_testcases():

    file_ = open('./Config_files_2/prompts_list.json')

    prompt_dictionary = json.load(file_)

    return prompt_dictionary

def get_prompts_business_req():

    file_ =  open('./Config_files_2/prompts_list_bs_req.json')

    prompt_dictionary = json.load(file_)

    return prompt_dictionary


def convert_to_dataframe(entity_value_dict):
    
    model_dict = eval(entity_value_dict['Model Related'])
    model_df = pd.DataFrame()

    for product in model_dict.keys():

        check_vals = [0 if i == "" else 1 for i in model_dict[product].values()]

        if sum(check_vals)!=0:
            temp_df = pd.DataFrame([model_dict[product]],columns = model_dict[product].keys())
            model_df = pd.concat([model_df,temp_df])
        
        else:

            pass
    
    del entity_value_dict['Model Related']
    non_model_df = pd.DataFrame([entity_value_dict],columns = entity_value_dict.keys())
    non_model_df['key'] = "key"
    model_df['key'] = "key"
    df = pd.merge(left = non_model_df, right = model_df, how = "outer",on="key")
    return df

def preprocess_json_string(json_str):
    # Replace single quotes with double quotes
    json_str = json_str.replace("'", '"')
    # Replace Python's None, True, and False with JSON's null, true, and false
    json_str = json_str.replace('None', 'null')
    json_str = json_str.replace('True', 'true')
    json_str = json_str.replace('False', 'false')
    return json_str


def fix_json_string(json_str):
    # Attempt to fix common issues in JSON
    # Example: Ensure trailing commas are handled (if any)
    import re
    json_str = re.sub(r',\s*}', '}', json_str)  # Remove trailing comma before closing brace
    json_str = re.sub(r',\s*]', ']', json_str)  # Remove trailing comma before closing bracket
    return json_str
@app.route('/testing')

def home():
    u=main()
    return "IG-demo"

@app.route('/test1')
def test1():
    # Example usage for testing
    # files = {"file0": "Config_files/project charter 2.docx", ...}
    # result = main(files)
    return "Test endpoint. Use /upload to process files."

def main(file_paths):
    # return 'ig'
    try:

    
        print('hello')

        # brdpdf_name = brdpdf_path.split('/')[-1]
        # solpdf_name = solpdf_path.split('/')[-1]
        # brd_texts, brd_scanned_flag = get_pdf_to_text(brdpdf_path)
        # sol_texts, sol_scanned_flag = get_pdf_to_text(solpdf_path)
        
        # Combine the extracted text from both PDFs
        config_folder = 'Config_files'
        # return 'he'
    except Exception as e:
        print(f'Error: {e}')
        # return 'yes'
    
    """"# Construct the full paths to the text files
    ts1_path = os.path.join(config_folder, 'transcript1.txt')
    ts2_path = os.path.join(config_folder, 'transcript2.txt')
    ts3_path = os.path.join(config_folder, 'transcript3.txt')
    ts4_path = os.path.join(config_folder, 'transcript4.txt')
    ts5_path = os.path.join(config_folder, 'transcript5.txt')
    #scope_path=os.path.join(config_folder,'project charter 2.docx')
    brd_req = os.path.join(config_folder, 'project charter 2.docx') """

    # config folder = transcipts + doc files
    print(file_paths)
    text_files, docx_files = process_files_in_folder(file_paths)

    # Initialize an empty list to store the contents of all files
    transcripts = []

    if text_files:
        for file_name, file_path in text_files.items():
            print(f"Processing {file_name}: {file_path}")
            # Process the file and append the result to the list
            file_content = get_pdf_to_text(file_path)  # Assuming this returns a string or list
            transcripts += file_content
    else:
        print("No Text Files passed")



    brd_template = []
    if docx_files:
        for _,items in docx_files.items():
            brd_template += get_pdf_to_text(items)
    else:
        print("No Doc or PDF Files passed")

    print(f'Extracted transcripts: {transcripts} and {len(brd_template)} BRD templates')


    # Create embeddings for the combined texts
    embeddings_transcript = get_embeddings()
    #embeddings = combined_texts

    combined_pdf_name = f"combined_ts"  # Combine the names for reference
    db = load_into_vectordb(transcripts, embeddings_transcript, combined_pdf_name)
    template = get_prompt_template()
    llm = get_model()

    # ['Executive Summary',"Purpose", "Objectives"]
    prompt_brd = get_prompts_brd()

    Prompt = PromptTemplate(template=template,input_variables=['context', 'question'])

    retriever = db.as_retriever(search_kwargs={'k': 10})

    qa_llm = RetrievalQA.from_chain_type(llm=llm,
                                     chain_type='stuff',
                                     retriever=retriever,
                                     return_source_documents=True,verbose=True,
                                     chain_type_kwargs={'prompt': Prompt})
    
    entity_value_dict = {}

    if "notscanned" == "scanned":
        scan_based_prompt = "This is OCR result of scanned document"
    else:
        scan_based_prompt = ""
    brd_output = {}
    #First 3 
    
    for prompt_key in prompt_brd.keys():
        prompt = prompt_brd[prompt_key]
        print(prompt_key,prompt[:100])
        try:
            output = qa_llm({'query': prompt})
            output_str=output["result"]
        except Exception as e:
            print(e)
            output_str = "Not able to extract the information"
        print(f'Output str is for {prompt_key} : {output_str[:40]}')
        brd_output[prompt_key]  = output_str
        #print(output_str)
        #print(f"Prompt: {prompt}")
        #print(f"Result: {output_str}")


    # Create embeddings for the combined texts
    embeddings_brd = get_embeddings()
    # embeddings = combined_texts
    try:
        combined_pdf_name = f"combined_brd"  # Combine the names for reference
        DB = load_into_vectordb(brd_template, embeddings_brd, combined_pdf_name)
        template = get_prompt_template()
    except Exception as e:
        print(f'Error: {e}')
    LLM = get_model()
    # prompt_dictionary = get_prompts_dictionary()
    # prompt_dictionary_testcases = get_prompts_dictionary_testcases()
    prompt_bs_req = get_prompts_business_req()


    Prompt = PromptTemplate(template=template, input_variables=['context', 'question'])

    Retriever = DB.as_retriever(search_kwargs={'k': 10})

    qa_LLM = RetrievalQA.from_chain_type(llm=LLM,
                                         chain_type='stuff',
                                         retriever=Retriever,
                                         return_source_documents=True, verbose=True,
                                         chain_type_kwargs={'prompt': Prompt})

    #Last 3
    for prompt_key in prompt_bs_req.keys():
        prompt = prompt_bs_req[prompt_key]
        print(prompt[:100])

        try:
            output = qa_LLM({'query': prompt})
            output_str=output["result"]
        except Exception as e:
            print(e)
            output_str = "Not able to extract information"

        brd_output[prompt_key] = output_str
   
    key_order = ['Executive Summary',"Purpose", "Objectives", "Business Needs and Requirements", "Key Stakeholders", "Key Milestones with Timelines"]

    # Reorder the dictionary
    reordered_brd = brd_output
    # reordered_brd = {key: brd_output[key] for key in key_order if key in brd_output}
    print(reordered_brd)
    for key in reordered_brd:
        print(f"------------------Printing the key {key}---------------------")
        print(reordered_brd[key])

    return reordered_brd
# main()

#debug files
"""
files = {"file0" : "Config_files/project charter 2.docx", "file1" : "Config_files/transcript1.txt",
         "file2" : "Config_files/transcript2.txt","file3" : "Config_files/transcript3.txt",
         "file4" : "Config_files/transcript4.txt","file5" : "Config_files/transcript5.txt",
         "file6" : "Config_files/transcript6.txt"}

brd_output_final = main(files)"""


def final_cleaning(final_df):

    final_df['Model Name'] = final_df['Model Name'].astype(str)
    final_df['Serial Number'] = final_df['Serial Number'].astype(str)
    pdb.set_trace()
    final_df = final_df.loc[~((final_df['Model Name']=="nan")&(final_df['Serial Number']=="nan")),]
    final_df = final_df.loc[~((final_df['Model Name']=="N/A")&(final_df['Serial Number']=="N/A")),]
    final_df = final_df.loc[~((final_df['Model Name']=="")&(final_df['Serial Number']=="")),]
    final_df['Model Name'] = final_df['Model Name'].str.replace('nan',"")
    final_df['Serial Number'] = final_df['Serial Number'].str.replace('nan',"")
    #pdb.set_trace()
    return final_df

final_df = pd.DataFrame()
# for pdf in os.listdir( "./Partsource contracts/Sample contracts/"):
    # if '.pdf' in pdf:
# print("=================================")
# pdf = "resume3.pdf"
# print(pdf)
# temp_df = main(pdf_path = "./resumes/"+pdf)
# print(temp_df)

@app.route('/pdfs/<filename>')
def serve_pdf(filename):
    # Construct the path to the PDF file on the server
      # Update with the actual file path
    pdf_file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)

    # Serve the file using Flask's send_file function
    return send_file(pdf_file_path)
# @app.route('/upload', methods=['POST'])
# def upload_file():
#     if 'pdf' not in request.files:
#         return jsonify({'error': 'No file '}), 400
    
#     pdf_files = request.files.getlist('pdf')  # Get a list of uploaded PDF files
#     print(pdf_files)
#     extracted_entities_list = []  # List to accumulate extracted entities

#     for pdf_file in pdf_files:
#         if pdf_file.filename == '':
#             continue

#         filename = secure_filename(pdf_file.filename)
#         pdf_file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)

#         pdf_file.save(pdf_file_path)

#         # Extract entities from the saved PDF file
#         extracted_entities = main(pdf_file_path)
#         extracted_entities['Pdf_name'] = filename

#         # Append extracted entities to the list
#         extracted_entities_list.append(extracted_entities)

#     return jsonify({'message': 'Files uploaded successfully', 'entities': extracted_entities_list})
def preprocess_summary(summary):
    # Add double quotes around keys and fix quotes inside strings
    processed_summary = summary
    processed_summary = processed_summary.replace("'", '"')  # Replace single quotes with double quotes
    processed_summary = processed_summary.replace('“', '"').replace('”', '"')  # Replace smart quotes with double quotes
    processed_summary = processed_summary.replace(' : ', '": ')  # Add double quotes around keys
    processed_summary = '{' + processed_summary + '}'  # Ensure the summary starts and ends with curly braces
    return processed_summary


#u=main()


# Configure upload folder
#app.config['UPLOAD_FOLDER'] = '/path/to/upload/folder'
@app.route('/update-prompts', methods=['POST'])
def update_prompts():
    try:
        data = request.get_json()
        if not data or not isinstance(data, dict):
            return jsonify({'error': 'Invalid input, expected a JSON object with key-value pairs.'}), 400

        prompts_file = r'C:\Users\hemac\brd-assist-azure\brd-assist\brd-assist-backend\Config_files_2\prompts_list_bs_req.json'

        # Load existing prompts
        with open(prompts_file, 'r', encoding='utf-8') as f:
            prompts = json.load(f)

        # Update keys with new values
        for key, value in data.items():
            if key in prompts:
                prompts[key] = value
            else:
                # Optionally, skip or add new keys
                prompts[key] = value

        # Save updated prompts back to file
        with open(prompts_file, 'w', encoding='utf-8') as f:
            json.dump(prompts, f, ensure_ascii=False, indent=4)

        return jsonify({'message': 'Prompts updated successfully', 'updated_prompts': prompts})
    except Exception as e:
        return jsonify({'error': 'Could not update prompts', 'details': str(e)}), 500

@app.route('/generated-prompts', methods=['GET'])
def get_generated_prompts():
    try:
        with open(r'C:\Users\hemac\brd-assist-azure\brd-assist\brd-assist-backend\Config_files_2\prompts_list_bs_req.json', 'r', encoding='utf-8') as f2:
            prompts_bs_req = json.load(f2)
        # Combine the two dictionaries
        combined_prompts = {**prompts_bs_req}
        return jsonify({'prompts': combined_prompts})
    except Exception as e:
        return jsonify({'error': 'Could not read prompt files', 'details': str(e)}), 500

@app.route('/upload', methods=['POST'])
def upload_file():
    #pdb.set_trace()

    # Check if any files are uploaded
    if not request.files:
        return jsonify({'error': 'No files uploaded'}), 400

    # Initialize variables to store file paths and extracted entities
    file_paths = {}

    # Loop through uploaded files dynamically
    for key in request.files.keys():
        file = request.files[key]

        # Skip empty filenames
        if file.filename == '':
            return jsonify({'error': f'File for {key} is empty or not selected'}), 400

        # Create a secure filename and generate the file path
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)

        # Save the file to the upload folder
        file.save(file_path)

        # Store file path with dynamic key
        file_paths[key] = file_path

    # Pass all file paths to the main function for processing
    try:
        extracted_entities = main(file_paths)  # Pass file_paths to main()



    except Exception as e:
        return jsonify({'error': 'Error while processing files', 'details': str(e)}), 500

    """    
    # Include filenames in the extracted entities for reference
    for key, path in file_paths.items():
        extracted_entities[key] = os.path.basename(path) """

    return jsonify({'message': 'Files uploaded and processed successfully', 'entities': extracted_entities})

if __name__ == '__main__':
    app.run(debug=True)