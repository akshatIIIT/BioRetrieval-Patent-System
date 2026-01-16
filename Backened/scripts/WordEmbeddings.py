import sys
import json
import warnings
from gensim.models import Word2Vec
from nltk.tokenize import sent_tokenize, word_tokenize
import nltk

# Optional: Add nltk punkt path if needed
# nltk.data.path.append(r"C:\Users\pc\AppData\Roaming\nltk_data")

warnings.filterwarnings(action='ignore')

def sanitize_text(text):
    return text.encode("utf-8", "ignore").decode("utf-8", "ignore")

def tokenize_sentences(text):
    sentences = []
    for sentence in sent_tokenize(text):
        words = [word.lower() for word in word_tokenize(sentence)]
        sentences.append(words)
    return sentences

if __name__ == "__main__":
    try:
        # ✅ Read input from stdin
        input_text = sys.stdin.read().strip()
        input_text = sanitize_text(input_text)

        # ✅ Tokenize the input into sentences of word lists
        tokenized = tokenize_sentences(input_text)

        # ✅ Train CBOW model
        model_cbow = Word2Vec(tokenized, min_count=1, vector_size=100, window=5, sg=0)
        cbow_vocab = model_cbow.wv.index_to_key

        # ✅ Train Skip-gram model
        model_sg = Word2Vec(tokenized, min_count=1, vector_size=100, window=5, sg=1)
        sg_vocab = model_sg.wv.index_to_key

        # ✅ Output vocabularies as JSON
        output = {
            "cbow_vocab": cbow_vocab,
            "skipgram_vocab": sg_vocab
        }
        print(json.dumps(output))

    except Exception as e:
        print(json.dumps({ "error": str(e) }))
        sys.exit(1)
