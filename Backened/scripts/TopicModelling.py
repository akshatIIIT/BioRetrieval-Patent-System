# from sklearn.feature_extraction.text import CountVectorizer
# import os
# cv = CountVectorizer(max_df=0.9,min_df=2, stop_words='english')

# path = r'C:\Users\ANJALI\Desktop\KeyWord Extraction\Gecko'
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
# dtm  = cv.fit_transform(patentsData)

# from sklearn.decomposition import LatentDirichletAllocation
# lda = LatentDirichletAllocation(n_components=7,random_state=101)

# lda_fit  = lda.fit(dtm)

# # understanding each topics top 10 common words  
# for id_value, value in enumerate(lda_fit.components_):
#     print(f"The topic would be {id_value}") 
#     print([cv.get_feature_names_out()[index] for index in value.argsort()   [-20:]])
#     print("\n")

import sys
import json
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.decomposition import LatentDirichletAllocation

def sanitize_text(text):
    return text.encode("utf-8", "ignore").decode("utf-8", "ignore")


# -------- ENTRY POINT --------
if __name__ == "__main__":
    try:
        # ✅ Read text from stdin
        input_text = sys.stdin.read().strip()
    except Exception as e:
        print(json.dumps({"error": f"Failed to read input: {str(e)}"}))
        sys.exit(1)

    input_text = sanitize_text(input_text)
    # Wrap input in list for CountVectorizer
    documents = [input_text]

    # Vectorize text
    cv = CountVectorizer(max_df=2, min_df=0.9, stop_words='english')
    try:
        dtm = cv.fit_transform(documents)
    except ValueError as ve:
        print(json.dumps({"error": f"Vectorization error: {str(ve)}"}))
        sys.exit(1)

    # LDA model
    lda = LatentDirichletAllocation(n_components=3, random_state=42)  # You can tune n_components
    lda.fit(dtm)

    # Extract top keywords for each topic
    topic_keywords = {}
    feature_names = cv.get_feature_names_out()

    for topic_idx, topic in enumerate(lda.components_):
        top_indices = topic.argsort()[-10:][::-1]
        top_words = [feature_names[i] for i in top_indices]
        topic_keywords[f"Topic_{topic_idx + 1}"] = top_words

    # Output JSON
    print(json.dumps(topic_keywords))

