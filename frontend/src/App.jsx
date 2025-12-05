import React from 'react';
import ArticleList from './components/ArticleList';

export default function App() {
  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif',
      color: 'LightPink',
      }}>
      <h1>Auto-Generated Blog</h1>
      <ArticleList />
    </div>
  );
}