import Editor from "@monaco-editor/react";
import { useState } from "react";

import { useEffect } from "react";


const problems = [
  {
    title: "Add Two Numbers",
    description: "Write a program to add two numbers.",
    testCases: [
      { input: "10 20", output: "30" },
      { input: "5 7", output: "12" }
    ],
    hiddenCases: [
      { input: "100 200", output: "300" },
      { input: "1 1", output: "2" }
    ]
  },
  {
    title: "Add Two Numbers",
    description: "Write a program to add two numbers.",
    requiresInput: true
  },
  {
    title: "Multiply Two Numbers",
    description: "Write a program to multiply two numbers.",
    requiresInput: true
  },
  {
    title: "Check Even or Odd",
    description: "Check if a number is even or odd.",
    requiresInput: true
  },
  {
    title: "Find Largest Number",
    description: "Find the largest among three numbers.",
    requiresInput: true
  },
  {
    title: "Reverse a Number",
    description: "Reverse a given number.",
    requiresInput: true
  }
];

function App() {
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [language, setLanguage] = useState("62");
  const [input, setInput] = useState(""); 
  const [currentProblem, setCurrentProblem] = useState(0);
  const [result, setResult] = useState("");
  const [inputError, setInputError] = useState("");
  const [requiresInput, setRequiresInput] = useState(false);

      useEffect(() => {
      setInput("");
      setInputError("");
    }, [currentProblem]);

          const detectInputRequired = (code, language) => {
          if (!code) return false;

          // Java
          if (language === "62") {
            return code.includes("Scanner") || code.includes("next");
          }

          // Python
          if (language === "71") {
            return code.includes("input(");
          }

          // C++
          if (language === "54") {
            return code.includes("cin");
          }

          return false;
        };


  const runCode = async () => {
  try {
    const response = await fetch(
      "https://ce.judge0.com/submissions?base64_encoded=false&wait=true",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          source_code: code,
          language_id: parseInt(language),
          stdin: input
        })
      }
    );

    const data = await response.json();

    const outputText =
      data.stdout ||
      data.stderr ||
      data.compile_output ||
      "No output";

    setOutput(outputText);

    let expected = "";

    // 🔥 Problem logic
    switch (problems[currentProblem].title) {

      case "Add Two Numbers":
        const nums1 = input.split(" ").map(Number);
        expected = (nums1[0] + nums1[1]).toString();
        break;

      case "Multiply Two Numbers":
        const nums2 = input.split(" ").map(Number);
        expected = (nums2[0] * nums2[1]).toString();
        break;

      case "Check Even or Odd":
        const n = parseInt(input);
        expected = (n % 2 === 0) ? "Even" : "Odd";
        break;

      case "Find Largest Number":
        const nums3 = input.split(" ").map(Number);
        expected = Math.max(...nums3).toString();
        break;

      case "Reverse a Number":
        expected = input.split("").reverse().join("");
        break;

      default:
        expected = "";
    }

    // ✅ Validation
    if (Number(outputText.trim()) === Number(expected)) {
      setResult("✅ Correct Answer");
    } else {
      setResult(`❌ Wrong Answer (Expected: ${expected})`);
    }

  } catch (error) {
    setOutput("Error running code");
  }
};
const validateInput = (value) => {
  let error = "";
  const nums = value.trim().split(" ").map(Number);

  switch (problems[currentProblem].title) {

    case "Add Two Numbers":
    case "Multiply Two Numbers":
      if (nums.length !== 2 || nums.some(isNaN)) {
        error = "Enter exactly 2 numbers (e.g., 10 20)";
      }
      break;

    case "Find Largest Number":
      if (nums.length !== 3 || nums.some(isNaN)) {
        error = "Enter exactly 3 numbers (e.g., 5 10 3)";
      }
      break;

    case "Check Even or Odd":
      if (isNaN(parseInt(value))) {
        error = "Enter a valid number";
      }
      break;

    case "Reverse a Number":
      if (!value.trim()) {
        error = "Enter a number";
      }
      break;

    default:
      break;
  }

  setInputError(error);
};

  return (
    <div style={{ padding: "20px" }}>
      <h1>AI Coding Platform</h1>

      <div style={{ display: "flex", gap: "20px" }}>

        <div style={{ width: "40%" }}>
  
          <button onClick={() => setCurrentProblem(Math.floor(Math.random() * problems.length))}>
            Generate Problem 🎲
          </button>

          <h2>{problems[currentProblem].title}</h2>
          <p>{problems[currentProblem].description}</p>

        </div>
                
        
        {/* RIGHT */}
        <div style={{ width: "60%" }}>
          <h2>Code Editor</h2>
          <select
            onChange={(e) => {
              const lang = e.target.value;
              setLanguage(lang);

              // 🔥 re-check when language changes
              setRequiresInput(detectInputRequired(code, lang));
            }}
          >
            <option value="62">Java</option>
            <option value="71">Python</option>
            <option value="54">C++</option>
          </select>

          <Editor
            height="300px"
            defaultLanguage="java"
            value={code}
            onChange={(value) => {
              const newCode = value || "";
              setCode(newCode);
                // 🔥 detect input here
              setRequiresInput(detectInputRequired(newCode, language));
            }}
          />
          {requiresInput && (
            <>
              <h3>Input</h3>
              <textarea
                rows="4"
                cols="50"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  validateInput(e.target.value);
                }}
                placeholder="Enter input here"
              />
              <p style={{ color: "red" }}>{inputError}</p>
            </>
          )}

          <br /><br />
          <button 
            onClick={runCode}
            disabled={requiresInput && (!input.trim() || inputError)}
          >
            Run Code
          </button>
          <h3>Output</h3>
          <pre>{output}</pre>
          <h3>{result}</h3>
        </div>

      </div>
    </div>
  );
}

export default App;