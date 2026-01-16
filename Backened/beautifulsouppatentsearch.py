import sys
import json
import os
import time
import traceback
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from selenium.common.exceptions import TimeoutException
from webdriver_manager.chrome import ChromeDriverManager
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
def search_uspto_all_results(query_text, operator="AND", max_entries=2000):
    options = webdriver.ChromeOptions()
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_experimental_option("excludeSwitches", ["enable-automation"])
    options.add_experimental_option('useAutomationExtension', False)

    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

    titles = []
    doc_ids = []

    try:
        print("[+] Opening USPTO Public Search...")
        driver.get("https://ppubs.uspto.gov/pubwebapp/")
        time.sleep(60)  # Let JS-heavy site fully load

        print("[+] Setting operator...")
        operator_dropdown = WebDriverWait(driver, 30).until(
            EC.element_to_be_clickable((By.ID, "search-or-select"))
        )
        Select(operator_dropdown).select_by_value(operator)

        print("[+] Waiting for trix-editor...")
        WebDriverWait(driver, 30).until(
            EC.presence_of_element_located((By.TAG_NAME, "trix-editor"))
        )
        time.sleep(2)

        print("[+] Injecting query...")
        js = f"""
        const trixEditor = document.querySelector('trix-editor');
        const trixInputId = trixEditor.getAttribute('input');
        const trixInput = document.getElementById(trixInputId);

        if (trixEditor && trixEditor.editor && trixInput) {{
            const query = {repr(query_text)};
            trixEditor.dispatchEvent(new MouseEvent('mousedown', {{ bubbles: true }}));
            trixEditor.dispatchEvent(new MouseEvent('mouseup', {{ bubbles: true }}));
            trixEditor.focus();
            trixEditor.editor.loadHTML(query);
            trixEditor.editor.setSelectedRange([0, 0]);
            trixInput.value = query;
            ['input', 'change'].forEach(eventType => {{
                trixInput.dispatchEvent(new Event(eventType, {{ bubbles: true }}));
                trixEditor.dispatchEvent(new Event(eventType, {{ bubbles: true }}));
            }});
        }}
        """
        driver.execute_script(js)
        time.sleep(5)

        enable_button_js = """
        const searchBtn = document.getElementById("search-btn-search");
        if (searchBtn) {
            searchBtn.removeAttribute("disabled");
        }
        """
        driver.execute_script(enable_button_js)
        time.sleep(1)

        print("[+] Clicking search button...")
        search_button = WebDriverWait(driver, 30).until(
            EC.element_to_be_clickable((By.ID, "search-btn-search"))
        )
        driver.execute_script("arguments[0].scrollIntoView(true);", search_button)
        time.sleep(3)
        search_button.click()
        time.sleep(10)

        print("[+] Waiting for results to load...")
        viewport_xpath = "/html/body/div[3]/div[3]/div[5]/div/div[2]/div[1]/div[1]/div[2]/div/div/div[4]"
        viewport = WebDriverWait(driver, 60).until(
            EC.presence_of_element_located((By.XPATH, viewport_xpath))
        )

        seen = set()
        scroll_attempts = 0
        max_scrolls = 1000

        print(f"[+] Scrolling to collect results (up to {max_entries})...")
        while len(titles) < max_entries and scroll_attempts < max_scrolls:
            previous_count = len(titles)

            title_divs = driver.find_elements(By.XPATH, "//div[contains(@aria-describedby,'inventionTitle')]")
            docid_divs = driver.find_elements(By.XPATH, "//div[contains(@aria-describedby,'documentId')]")

            for t_div, d_div in zip(title_divs, docid_divs):
                try:
                    title_span = t_div.find_element(By.TAG_NAME, "span")
                    title = title_span.get_attribute("title").strip() if title_span else t_div.text.strip()
                    doc_button = d_div.find_element(By.TAG_NAME, "button")
                    doc_id = doc_button.text.strip() if doc_button else d_div.text.strip()

                    if (title, doc_id) not in seen:
                        seen.add((title, doc_id))
                        titles.append(title)
                        doc_ids.append(doc_id)
                except Exception:
                    continue

            if len(titles) >= max_entries:
                break

            if len(titles) == previous_count:
                break

            driver.execute_script("arguments[0].scrollTop += 500;", viewport)
            time.sleep(1)
            scroll_attempts += 1

        print(f"[OK] Total results collected: {len(titles)}")

    except TimeoutException:
        print("[-] Timeout while loading.")
    except Exception:
        print("[-] Unexpected error:")
        traceback.print_exc()
    finally:
        driver.quit()

    return [{"doc_id": d, "title": t} for t, d in zip(titles, doc_ids)]


if __name__ == "__main__":
    try:
        # Read parameters from stdin
        raw_input = sys.stdin.read()
        params = json.loads(raw_input)

        keywords = params.get("keywords", [])
        operator = params.get("operator", "AND")
        max_entries = params.get("max_entries", 500)

        # Build search query string
        query_text = f" {operator} ".join([f'"{kw}"' for kw in keywords])

        # Run search
        results = search_uspto_all_results(query_text, operator=operator, max_entries=max_entries)

        # Save to patents.json in the same folder
        output_file = os.path.join(os.path.dirname(__file__), "patents.json")
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=2)

        print(f"[✓] Saved {len(results)} patents to {output_file}")

    except Exception as e:
        print(f"[!] Error: {e}")
        sys.exit(1)
