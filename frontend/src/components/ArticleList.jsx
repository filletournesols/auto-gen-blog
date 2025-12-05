import React, { useEffect, useState } from 'react';

export default function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('http://localhost:4000/articles')
      .then(res => res.json())
      .then(setArticles)
      .catch(console.error);
  }, []);

  const selectArticle = async (id) => {
    try {
      const res = await fetch(`http://localhost:4000/articles/${id}`);
      const data = await res.json();
      setSelected(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      {articles.length === 0 && <p>No articles found</p>}

      {!selected ? (
        // list of articles
        articles.map(article => (
          <div
            key={article.id}
            style={{
              borderBottom: '1px dotted LightSteelBlue',
              marginBottom: '10px',
              cursor: 'pointer',
              padding: '10px'
            }}
            onClick={() => selectArticle(article.id)}
          >
            <h3 style={{ color: 'LightPink' }}>{article.title}</h3>
            <p style={{ color: 'LightSteelBlue' }}>
              {new Date(article.created_at).toLocaleString()}
            </p>
          </div>
        ))
      ) : (
        // selected article view
        <div style={{ padding: '10px' }}>
          <button
            onClick={() => setSelected(null)}
            style={{
              backgroundColor: 'LightYellow',
              color: 'LightSteelBlue',
              padding: '8px 8px',
              border: '2px dotted HoneyDew',
              borderRadius: '10px',
              cursor: 'pointer'
            }}
          >
            Back
          </button>

          <h2 style={{ color: 'LightPink' }}>{selected.title}</h2>

          <p style={{ color: 'LightSteelBlue' }}>
            {new Date(selected.created_at).toLocaleString()}
          </p>

          <p style={{ 
            color: 'LightSteelBlue', 
            whiteSpace: 'pre-wrap' }}>
            {selected.content}
          </p>
        </div>
      )}
    </div>
  );
}