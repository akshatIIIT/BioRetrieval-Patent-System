# from keybert import KeyBERT
# from nltk.stem import WordNetLemmatizer
# import nltk
# nltk.download('wordnet')
# lemmatizer = WordNetLemmatizer()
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
# stopwordsList = []
# with open('allStopwords.txt','r') as myfile:
#     wordsList = myfile.readlines()
#     for i in wordsList:
#         newText = ""
#         for j in i:
#             if(j!="\n" and j!=" "):
#                 newText+=j
#         stopwordsList.append(newText)

# import os
# path = r'C:\Users\ANJALI\Desktop\KeyWord Extraction\Spider'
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
# import re
# def contains_number(word):
#     # Define a regular expression pattern to match words containing numbers
#     pattern = r'\b\w*\d\w*\b'

#     # Use re.search to find a match in the text
#     match = re.search(pattern, word)

#     # If a match is found, return True; otherwise, return False
#     return match is not None
# lemmatizedWords = []
# patentSen = ""
# for patentLine in patentsData:
#     patentSen+=patentLine

# from nltk.stem import PorterStemmer
# from nltk.tokenize import word_tokenize
 
# ps = PorterStemmer()

# appendedTopTerms = []
# kw_model = KeyBERT()
# keywords = kw_model.extract_keywords(patentSen, top_n=175, use_mmr=True)
# for i in keywords:
#     if i[0].lower() not in stopwordsList and contains_number(i[0])==False and ps.stem(i[0]) not in lemmatizedWords:
#         appendedTopTerms.append(i[0])
#         lemmatizedWords.append(ps.stem(i[0]))

# for i in appendedTopTerms:
#     print(i)

# """
# kw_model = KeyBERT()
# keywordsAllPatents = [] 
# for textDoc in patentsData:
#     keywordsInPatent = []
#     keywords = kw_model.extract_keywords(textDoc, top_n=50000)
#     for i in keywords:
#         if i[0].lower() not in stopwordsList and contains_number(i[0])==False:
#             keywordsInPatent.append(i[0])
#     keywordsAllPatents.append(keywordsInPatent)

# result = set(keywordsAllPatents[0])
# for s in keywordsAllPatents[1:]:
#     result.intersection_update(s)
# commonTopTerms = list(result)
# print(commonTopTerms)
# """



# import sys
# import json
# import re
# from keybert import KeyBERT
# from nltk.stem import PorterStemmer
# from nltk.tokenize import word_tokenize
# from nltk.corpus import stopwords
# import nltk

# # Download required resources
# # nltk.download('punkt')
# # nltk.download('punkt_tab')
# # nltk.download('stopwords')

# # Initialize tools
# ps = PorterStemmer()
# kw_model = KeyBERT()
# stopwordsList = set(stopwords.words('english'))

# # Load custom stopwords from file
# try:
#     with open('allStopwords.txt', 'r') as myfile:
#         for line in myfile:
#             word = line.strip()
#             if word:
#                 stopwordsList.add(word.lower())
# except FileNotFoundError:
#     pass  # Continue even if custom file not found

# def contains_number(word):
#     return re.search(r'\d', word) is not None

# def sanitize_text(text):
#     return text.encode("utf-8", "ignore").decode("utf-8", "ignore")

# # === MAIN ===
# if __name__ == "__main__":
#     try:
#         input_text = sys.stdin.read().strip()
#         input_text = sanitize_text(input_text)
#     except Exception as e:
#         print(json.dumps({ "error": f"Failed to read input: {str(e)}" }))
#         sys.exit(1)

#     # Step 1: Tokenize, remove stopwords, and stem
#     tokens = word_tokenize(input_text.lower())
#     filtered_tokens = []

#     for word in tokens:
#         if word.isalpha() and word not in stopwordsList and not contains_number(word):
#             stemmed = ps.stem(word)
#             filtered_tokens.append(stemmed)

#     # Step 2: Rebuild text and apply KeyBERT
#     cleaned_text = " ".join(filtered_tokens)
#     keywords = kw_model.extract_keywords(cleaned_text, top_n=175, use_mmr=True)

#     # Step 3: Final filtering
#     final_keywords = []
#     seen_stems = set()

#     for kw, score in keywords:
#         stemmed_kw = ps.stem(kw.lower())
#         if (
#             kw.lower() not in stopwordsList and
#             not contains_number(kw) and
#             stemmed_kw not in seen_stems
#         ):
#             final_keywords.append(kw)
#             seen_stems.add(stemmed_kw)

#     # Output as JSON
#     print(json.dumps(final_keywords))


import sys
import json
import re
from keybert import KeyBERT
from nltk.tokenize import word_tokenize
from nltk.stem import PorterStemmer
from nltk.corpus import stopwords
import nltk

# Uncomment if not already downloaded
# nltk.download('punkt')
# nltk.download('stopwords')

ps = PorterStemmer()
kw_model = KeyBERT()
stopwordsList = set(stopwords.words('english'))

# Load custom stopwords
try:
    with open('allStopwords.txt', 'r') as f:
        for line in f:
            word = line.strip().lower()
            if word:
                stopwordsList.add(word)
except FileNotFoundError:
    pass

def contains_number(word):
    return re.search(r'\d', word) is not None

def sanitize_text(text):
    return text.encode("utf-8", "ignore").decode("utf-8", "ignore")

if __name__ == "__main__":
    try:
        input_text = sys.stdin.read().strip()
        input_text = sanitize_text(input_text)
    except Exception as e:
        print(json.dumps({ "error": f"Failed to read input: {str(e)}" }))
        sys.exit(1)

    # Step 1: Tokenize and filter (but don’t stem yet)
    tokens = word_tokenize(input_text.lower())
    filtered_tokens = [
        word for word in tokens
        if word.isalpha() and word not in stopwordsList and not contains_number(word)
    ]
    cleaned_text = " ".join(filtered_tokens)

    # Step 2: Apply KeyBERT on natural (non-stemmed) but cleaned text
    keywords = kw_model.extract_keywords(cleaned_text, top_n=200, use_mmr=True)

    # Step 3: Filter and deduplicate using stemming
    seen_stems = set()
    final_keywords = []

    for kw, _ in keywords:
        kw_clean = kw.strip().lower()
        kw_stem = ps.stem(kw_clean)

        if (
            kw_clean not in stopwordsList and
            not contains_number(kw_clean) and
            kw_stem not in seen_stems
        ):
            final_keywords.append(kw)
            seen_stems.add(kw_stem)

        if len(final_keywords) == 100:
            break
        
    print(json.dumps(final_keywords))


