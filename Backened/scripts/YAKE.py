# import yake
# import os
# import re


# # Specifying Parameters
# language = "en"
# max_ngram_size = 1
# deduplication_thresold = 0.9
# deduplication_algo = 'seqm'
# windowSize = 120
# numOfKeywords = 200

# def contains_number(word):
#     # Define a regular expression pattern to match words containing numbers
#     pattern = r'\b\w*\d\w*\b'

#     # Use re.search to find a match in the text
#     match = re.search(pattern, word)

#     # If a match is found, return True; otherwise, return False
#     return match is not None

# stopwordsList = []
# with open('allStopwords.txt','r') as myfile:
#     wordsList = myfile.readlines()
#     for i in wordsList:
#         newText = ""
#         for j in i:
#             if(j!="\n" and j!=" "):
#                 newText+=j
#         stopwordsList.append(newText)
# custom_kw_extractor = yake.KeywordExtractor(lan=language, n=max_ngram_size, dedupLim=deduplication_thresold, dedupFunc=deduplication_algo, windowsSize=windowSize, top=numOfKeywords, features=None, stopwords= stopwordsList)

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



# # Intersection of top terms in all patents
# """
# keywordsAllPatents = []
# for patentFile in patentsData:
#     keywordInPatent = []
#     keywords = custom_kw_extractor.extract_keywords(patentFile)
    
#     count = 1
#     newKeywords = sorted(keywords, key = lambda x: x[1], reverse=True)
#     for i in newKeywords:
#         if i[0] not in stopwordsList and contains_number(i[0])==False:
#             keywordInPatent.append(i[0])
#             count+=1
#         if(count>50000):
#             break
#     keywordsAllPatents.append(keywordInPatent)

# result = set(keywordsAllPatents[0])
# for s in keywordsAllPatents[1:]:
#     result.intersection_update(s)
# commonTopTerms = list(result)
# print(commonTopTerms)
# """

# patentSen = ""
# for patentLine in patentsData:
#     patentSen+=patentLine
# keywords = custom_kw_extractor.extract_keywords(patentSen)

# appendedTopTerms = []
    
# count = 1
# newKeywords = sorted(keywords, key = lambda x: x[1], reverse=True)
# for i in newKeywords:
#     if i[0].lower() not in stopwordsList and contains_number(i[0])==False:
#         appendedTopTerms.append(i[0])
#         count+=1
#     if(count>100):
#         break
# for i in appendedTopTerms:
#     print(i)


import sys
import json
import re
import yake
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

# nltk.download('punkt')
# nltk.download('stopwords')

ps = PorterStemmer()
stopwordsList = set(stopwords.words('english'))

# Load custom stopwords
try:
    with open('allStopwords.txt', 'r', encoding='utf-8') as f:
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

    # Step 1: Tokenize and filter
    tokens = word_tokenize(input_text.lower())
    filtered_tokens = [
        word for word in tokens
        if word.isalpha() and word not in stopwordsList and not contains_number(word)
    ]
    cleaned_text = " ".join(filtered_tokens)

    # Step 2: YAKE setup
    kw_extractor = yake.KeywordExtractor(
        lan="en",
        n=1,
        dedupLim=0.9,
        dedupFunc='seqm',
        windowsSize=120,
        top=200,
        features=None,
        stopwords=stopwordsList
    )

    # Step 3: Extract and post-process
    raw_keywords = kw_extractor.extract_keywords(cleaned_text)

    seen_stems = set()
    final_keywords = []

    for phrase, _ in sorted(raw_keywords, key=lambda x: x[1], reverse=True):
        phrase = phrase.strip().lower()
        stemmed = ps.stem(phrase)

        if (
            phrase not in stopwordsList and
            not contains_number(phrase) and
            stemmed not in seen_stems
        ):
            seen_stems.add(stemmed)
            final_keywords.append(phrase)

        if len(final_keywords) == 100:
            break

    print(json.dumps(final_keywords))
