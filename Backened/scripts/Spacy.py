# import spacy
# from collections import Counter
# from string import punctuation
# nlp = spacy.load("en_core_web_sm")
# nlp.max_length = 1500000
# def get_hotwords(text):
#     result = []
#     pos_tag = ['PROPN', 'ADJ', 'NOUN'] 
#     doc = nlp(text.lower()) 
#     for token in doc:
#         if(token.text in nlp.Defaults.stop_words or token.text in punctuation):
#             continue
#         if(token.pos_ in pos_tag):
#             result.append(token.text)
#     return result
# new_text = """
# When it comes to evaluating the performance of keyword extractors, you can use some of the standard metrics in machine learning: accuracy, precision, recall, and F1 score. However, these metrics don’t reflect partial matches. they only consider the perfect match between an extracted segment and the correct prediction for that tag.
# Fortunately, there are some other metrics capable of capturing partial matches. An example of this is ROUGE.
# """

# stopwordsList = []
# with open('allStopwords.txt','r') as myfile:
#     wordsList = myfile.readlines()
#     for i in wordsList:
#         newText = ""
#         for j in i:
#             if(j!="\n" and j!=" "):
#                 newText+=j
#         stopwordsList.append(newText)
# import re
# def contains_number(word):
#     # Define a regular expression pattern to match words containing numbers
#     pattern = r'\b\w*\d\w*\b'

#     # Use re.search to find a match in the text
#     match = re.search(pattern, word)

#     # If a match is found, return True; otherwise, return False
#     return match is not None
# import os
# path = r'C:\Users\ANJALI\Desktop\BTP Work\KeyWord Extraction\Spider'
# fileList = os.listdir(path)
# patentsData = []
# for k in fileList:
#     patentText = []
#     with open(path+"\\"+k,'r',encoding='utf-8') as file:
#         data = (file.readlines())
        
#         for i in data:
#             text = ""
#             for j in i:
#                 if(j!='\n'):
#                     text+=j
#             patentText.append(text)
#     for i in patentText:
#         if(i==''):
#             patentText.remove(i)
#     stringText = ""
#     for i in patentText:
#         stringText+=i+" "
#     patentsData.append(stringText)

# patentText = []
# with open('PatentData.txt','r') as file:
#     data = (file.readlines())
    
#     for i in data:
#         text = ""
#         for j in i:
#             if(j!='\n'):
#                 text+=j
#         patentText.append(text)
# for i in patentText:
#     if(i==''):
#         patentText.remove(i)
# stringText = ""
# for i in patentText:
#     stringText+=i+" "

# # import re
# # def contains_number(word):
# #     # Define a regular expression pattern to match words containing numbers
# #     pattern = r'\b\w*\d\w*\b'

# #     # Use re.search to find a match in the text
# #     match = re.search(pattern, word)

# #     # If a match is found, return True; otherwise, return False
# #     return match is not None

# patentSen = ""
# for patentLine in patentsData:
#     patentSen+=patentLine


# appendedTopTerms = []
# output = set(get_hotwords(patentSen))
# most_common_list = Counter(output).most_common(100)
# for item in most_common_list:
#     if item[0] not in stopwordsList and contains_number(item[0])==False:
#         appendedTopTerms.append(item[0])
# print(f"Spacy: ", end="")
# for i in appendedTopTerms:
#     print(f"{i}, ", end="")

# """
# keywordsAllPatents = []
# for i in patentsData:
#     keywordsInPatent = []
#     output = set(get_hotwords(i))
#     most_common_list = Counter(output).most_common(50000)
#     for item in most_common_list:
#         if item[0] not in stopwordsList and contains_number(item[0])==False:
#             keywordsInPatent.append(item[0])
#     keywordsAllPatents.append(keywordsInPatent)

# result = set(keywordsAllPatents[0])
# for s in keywordsAllPatents[1:]:
#     result.intersection_update(s)
# commonTopTerms = list(result)
# print(commonTopTerms)
# """

# import spacy
# from collections import Counter
# from string import punctuation
# import os
# import re

# nlp = spacy.load("en_core_web_sm")
# nlp.max_length = 1500000

# def get_hotwords(text):
#     result = []
#     pos_tag = ['PROPN', 'ADJ', 'NOUN']
#     doc = nlp(text.lower())
#     for token in doc:
#         if token.text in nlp.Defaults.stop_words or token.text in punctuation:
#             continue
#         if token.pos_ in pos_tag:
#             result.append(token.text)
#     return result

# def contains_number(word):
#     return bool(re.search(r'\b\w*\d\w*\b', word))

# # Load stopwords
# with open('allStopwords.txt', 'r') as f:
#     stopwordsList = [line.strip() for line in f if line.strip()]

# # Load patent text files
# path = r'C:\Users\ANJALI\Desktop\BTP Work\KeyWord Extraction\Spider'
# patentsData = []

# for filename in os.listdir(path):
#     if filename.endswith(".txt"):
#         with open(os.path.join(path, filename), 'r', encoding='utf-8') as file:
#             lines = file.readlines()
#             text = " ".join([line.strip() for line in lines if line.strip()])
#             patentsData.append(text)

# # Combine all patents into one text block
# combinedText = " ".join(patentsData)

# # Extract keywords
# keywords = get_hotwords(combinedText)
# filtered_keywords = [
#     word for word in keywords
#     if word not in stopwordsList and not contains_number(word)
# ]

# top_keywords = [kw for kw, _ in Counter(filtered_keywords).most_common(100)]

# print("Spacy: ", ", ".join(top_keywords))

import sys
import json
import spacy
from collections import Counter
from string import punctuation
import re

# Load spaCy model
nlp = spacy.load("en_core_web_sm")
nlp.max_length = 1500000

def sanitize_text(text):
    return text.encode("utf-8", "ignore").decode("utf-8", "ignore")


# Load stopwords from file
stopwordsList = []
with open('allStopwords.txt', 'r') as myfile:
    wordsList = myfile.readlines()
    for word in wordsList:
        word = word.strip()
        if word:
            stopwordsList.append(word)

# Helper function to check if word contains digits
def contains_number(word):
    return re.search(r'\b\w*\d\w*\b', word) is not None

# Extract hotwords using spaCy
def get_hotwords(text):
    result = []
    pos_tags = ['PROPN', 'ADJ', 'NOUN']
    doc = nlp(text.lower())

    for token in doc:
        if token.text in nlp.Defaults.stop_words or token.text in punctuation:
            continue
        if token.pos_ in pos_tags:
            result.append(token.text)
    return result

# -------- ENTRY POINT --------
if __name__ == "__main__":
    try:
        # ✅ Read input text via stdin (fixes ENAMETOOLONG)
        input_text = sys.stdin.read().strip()
    except Exception as e:
        print(json.dumps({"error": f"Failed to read input: {str(e)}"}))
        sys.exit(1)

    input_text = sanitize_text(input_text)
    # Process input text
    raw_keywords = get_hotwords(input_text)
    filtered_keywords = [
        word for word in raw_keywords
        if word not in stopwordsList and not contains_number(word)
    ]

    # Count and get top keywords
    top_keywords = [item[0] for item in Counter(filtered_keywords).most_common(100)]

    # Output as JSON
    print(json.dumps(top_keywords))

