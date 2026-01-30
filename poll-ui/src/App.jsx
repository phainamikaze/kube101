import { useState } from 'react'
import './App.css'
import { useEffect } from 'react';

function App() {

  const [question, setQuestion] = useState("default question?");
  const [option,setOption] = useState({"a":"yes","b":"no"})
  const [voted,setVoted] = useState(false)
  const [apiUrl,setApiUrl] = useState("")
  const [results,setResults] = useState([])

  async function vote(params) {
    try {
      await fetch(`${apiUrl}/api/vote/${params}`, {
        method: "POST",
      });
      setVoted(true);
      await getResult();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const option = formData.get("option");
    if (option) vote(option);
  };

  const getResult = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/results`);
      const data = await res.json();
      const sum = Object.keys(data).reduce((p,c)=>data[c]+p,1);
      const tdata = Object.keys(data).map(k=>{
        return {
          option: k,
          count: data[k],
          size: data[k] / sum,
        };
      })
      console.log(tdata)
      setResults(tdata);
    } catch (err) {
      console.error(err);
    }
  };
  const getConfig = async ()=> {
    try{
      const res = await fetch(`${apiUrl}/api/config`)
      const data = await res.json()
      setQuestion(data.question);
      setOption(data.option);
    } catch (err){
      console.error(err)
    }
  }
  useEffect(() => {
    const init = ()=>{
      getConfig()
    }
    init()
  }, []);
  return (
    <>
      <h1>Simple Poll Application</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <fieldset>
            <legend>
              <p>{question}</p>
            </legend>
            {voted ? (
              <div className="bar-chart">
                {results.map((e, i) => {
                  return (
                    <div
                      key={i}
                      className="bar"
                      style={{ "--size": `${e["size"]}` }}
                    >
                      ({e["option"]}) {e["count"]}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {!voted
              ? Object.keys(option).map((k) => {
                  return (
                    <p key={k}>
                      <input type="radio" name="option" value={k} />
                      {k}. {option[k]}
                    </p>
                  );
                })
              : null}
          </fieldset>
          <br />
          {!voted?<button type="submit">vote</button>:<button onClick={(e)=>{
            e.preventDefault()
            setVoted(false)
          }}>back</button>}
        </form>
      </div>

    </>
  );
}

export default App
