# # import spacy
# # import pytextrank

# # nlp = spacy.load("en_core_web_sm")
# # # add PyTextRank to the spaCy pipeline
# # nlp.add_pipe("textrank")
# # nlp.max_length = 1500000
# # stopwordsList = []
# # with open('allStopwords.txt','r') as myfile:
# #     wordsList = myfile.readlines()
# #     for i in wordsList:
# #         newText = ""
# #         for j in i:
# #             if(j!="\n" and j!=" "):
# #                 newText+=j
# #         stopwordsList.append(newText)
# # # examine the top-ranked phrases in the document
        
# # import os
# # path = r'C:\Users\ANJALI\Desktop\BTP Work\KeyWord Extraction\Spider'
# # fileList = os.listdir(path)
# # patentsData = []
# # for k in fileList:
# #     patentText = []
# #     with open(path+"\\"+k,'r',encoding='utf-8') as file:
# #         data = (file.readlines())
        
# #         for i in data:
# #             text = ""
# #             for j in i:
# #                 if(j!='\n'):
# #                     text+=j
# #             patentText.append(text)
# #     for i in patentText:
# #         if(i==''):
# #             patentText.remove(i)
# #     stringText = ""
# #     for i in patentText:
# #         stringText+=i+" "
# #     patentsData.append(stringText)

# # import re
# # def contains_number(word):
# #     # Define a regular expression pattern to match words containing numbers
# #     pattern = r'\b\w*\d\w*\b'

# #     # Use re.search to find a match in the text
# #     match = re.search(pattern, word)

# #     # If a match is found, return True; otherwise, return False
# #     return match is not None

# # newPatentData = []
# # patentSen = ""
# # for patentLine in patentsData:
# #     xLine = patentLine.lower()
# #     patentSen+=xLine

# # from nltk.stem import PorterStemmer
# # ps = PorterStemmer()
# # lemmatizedWords = []

# # appendedTopTerms = []
# # doc = nlp(patentSen)
# # for phrase in doc._.phrases[:1000]:
# #     if phrase.text.lower() not in stopwordsList and contains_number(phrase.text)==False and ps.stem(phrase.text.lower()) not in lemmatizedWords:
# #         appendedTopTerms.append(phrase.text)
# #         lemmatizedWords.append(ps.stem(phrase.text.lower()))

# # for i in appendedTopTerms:
# #     print(i)
# # """
# # keywordsAllPatents = []
# # for i in patentsData:
# #     wordsList = []
# #     doc = nlp(i)
# #     for phrase in doc._.phrases[:50000]:
# #         if phrase.text.lower() not in stopwordsList and contains_number(phrase.text)==False:
# #             wordsList.append(phrase.text)
# #     keywordsAllPatents.append(wordsList)

# # result = set(keywordsAllPatents[0])
# # for s in keywordsAllPatents[1:]:
# #     result.intersection_update(s)
# # commonTopTerms = list(result)
# # print(commonTopTerms)
# # """


import sys
import os
import json
import re
import spacy
import pytextrank
import nltk
import contextlib
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

# nltk.download('punkt')
# nltk.download('stopwords')

ps = PorterStemmer()
stopwordsList = set(stopwords.words('english'))

try:
    with open('allStopwords.txt', 'r') as myfile:
        for line in myfile:
            word = line.strip()
            if word:
                stopwordsList.add(word.lower())
except FileNotFoundError:
    pass

def contains_number(word):
    return re.search(r'\d', word) is not None

def sanitize_text(text):
    return text.encode("utf-8", "ignore").decode("utf-8", "ignore")

def main():
    try:
        input_text = sys.stdin.read().strip()
        input_text = sanitize_text(input_text)
    except Exception as e:
        print(json.dumps({ "error": f"Failed to read input: {str(e)}" }))
        return 1

    try:
        # Load spacy model and add pytextrank
        nlp = spacy.load("en_core_web_sm")
        nlp.add_pipe("textrank", last=True)
        nlp.max_length = 1500000

        # Aggressive tokenization and filtering
        tokens = word_tokenize(input_text.lower())
        cleaned_tokens = [
            word for word in tokens
            if word.isalpha() and word not in stopwordsList and not contains_number(word)
        ]

        # Reconstruct cleaned text to pass to spacy
        cleaned_text = " ".join(cleaned_tokens)

        # Run TextRank on cleaned text
        doc = nlp(cleaned_text)

        final_keywords = []
        seen_stems = set()

        for phrase in doc._.phrases:
            # Break each phrase into individual words
            words = phrase.text.lower().split()
            for word in words:
                word = word.strip()
                if word in stopwordsList or contains_number(word):
                    continue
                stemmed = ps.stem(word)
                if stemmed not in seen_stems:
                    seen_stems.add(stemmed)
                    final_keywords.append(word)
                if len(final_keywords) >= 100:
                    break
            if len(final_keywords) >= 100:
                break

        with open('textrank_output.json', 'w', encoding='utf-8') as outfile:
            json.dump(final_keywords, outfile)

        return 0
    except Exception as e:
        with open('textrank_error.log', 'w') as errfile:
            errfile.write(str(e))
        return 1



if __name__ == "__main__":
    # Redirect stdout/stderr safely to file
    main()









