import React from 'react';
import { populationHealthCopy } from './populationHealth';
import './populationHealth.css';

const india2026Copy = {
  en: {
    title: 'India demographics, 2026 estimate',
    note: 'PopulationStat mid-2026 estimates, supplied for this project. Projections vary by source.',
    population: 'Population by sex',
    rates: 'Birth and death rates',
    male: 'Male',
    female: 'Female',
    total: 'Total population',
    birth: 'Birth rate',
    death: 'Death rate',
    increase: 'Natural increase rate',
    millions: 'million people',
    perThousand: 'per 1,000 people',
    populationValue: 'Population (millions)',
    share: 'Share (%)',
    rateValue: 'Rate per 1,000 people',
    sexNote: 'Population and share estimates; male and female figures may not add exactly due to rounding.',
    rateNote: 'Birth, death and natural-increase rates are overall population rates, not male/female-specific rates.',
  },
  kn: {
    title: 'ಭಾರತದ ಜನಸಂಖ್ಯಾ ಅಂದಾಜು, 2026',
    note: 'ಯೋಜನೆಗಾಗಿ ನೀಡಲಾದ PopulationStat 2026ರ ಮಧ್ಯಭಾಗದ ಅಂದಾಜುಗಳು. ಮೂಲದ ಪ್ರಕಾರ ಅಂದಾಜುಗಳು ಬದಲಾಗಬಹುದು.',
    population: 'ಲಿಂಗದ ಪ್ರಕಾರ ಜನಸಂಖ್ಯೆ',
    rates: 'ಜನನ ಮತ್ತು ಮರಣ ದರಗಳು',
    male: 'ಪುರುಷರು',
    female: 'ಮಹಿಳೆಯರು',
    total: 'ಒಟ್ಟು ಜನಸಂಖ್ಯೆ',
    birth: 'ಜನನ ದರ',
    death: 'ಮರಣ ದರ',
    increase: 'ಸ್ವಾಭಾವಿಕ ಹೆಚ್ಚಳದ ದರ',
    millions: 'ಮಿಲಿಯನ್ ಜನರು',
    perThousand: 'ಪ್ರತಿ 1,000 ಜನರಿಗೆ',
    populationValue: 'ಜನಸಂಖ್ಯೆ (ಮಿಲಿಯನ್)',
    share: 'ಪಾಲು (%)',
    rateValue: 'ಪ್ರತಿ 1,000 ಜನರಿಗೆ ದರ',
    sexNote: 'ಜನಸಂಖ್ಯೆ ಮತ್ತು ಪಾಲಿನ ಅಂದಾಜುಗಳು; ರೌಂಡಿಂಗ್‌ನಿಂದ ಪುರುಷ ಮತ್ತು ಮಹಿಳೆಯರ ಸಂಖ್ಯೆಯ ಮೊತ್ತ ಸ್ವಲ್ಪ ಬದಲಾಗಬಹುದು.',
    rateNote: 'ಜನನ, ಮರಣ ಮತ್ತು ಸ್ವಾಭಾವಿಕ ಹೆಚ್ಚಳದ ದರಗಳು ಒಟ್ಟು ಜನಸಂಖ್ಯೆಯ ದರಗಳು; ಪುರುಷರು/ಮಹಿಳೆಯರಿಗೆ ಪ್ರತ್ಯೇಕ ದರಗಳಲ್ಲ.',
  },
  hi: {
    title: 'भारत का जनसांख्यिकीय अनुमान, 2026',
    note: 'इस परियोजना के लिए दिए गए PopulationStat मध्य-2026 अनुमान। स्रोत के अनुसार अनुमान अलग हो सकते हैं।',
    population: 'लिंग के अनुसार जनसंख्या',
    rates: 'जन्म और मृत्यु दर',
    male: 'पुरुष',
    female: 'महिला',
    total: 'कुल जनसंख्या',
    birth: 'जन्म दर',
    death: 'मृत्यु दर',
    increase: 'प्राकृतिक वृद्धि दर',
    millions: 'मिलियन लोग',
    perThousand: 'प्रति 1,000 लोग',
    populationValue: 'जनसंख्या (मिलियन)',
    share: 'हिस्सा (%)',
    rateValue: 'प्रति 1,000 लोगों की दर',
    sexNote: 'जनसंख्या और हिस्सेदारी के अनुमान; राउंडिंग के कारण पुरुष और महिला आंकड़ों का योग थोड़ा अलग हो सकता है।',
    rateNote: 'जन्म, मृत्यु और प्राकृतिक वृद्धि की दरें कुल जनसंख्या की दरें हैं, पुरुष/महिला-विशिष्ट दरें नहीं।',
  },
};

function India2026Demographics({ language }) {
  const labels = india2026Copy[language] || india2026Copy.en;
  const populations = [
    { label: labels.male, value: 757, share: '51.9%', className: 'male' },
    { label: labels.female, value: 701, share: '48.1%', className: 'female' },
  ];
  const rates = [
    { label: labels.birth, value: 16.25, className: 'birth' },
    { label: labels.death, value: 7.61, className: 'death' },
    { label: labels.increase, value: 8.64, className: 'increase' },
  ];

  return <section className="india-demographics period-education">
    <span className="section-kicker">{labels.title}</span>
    <p>{labels.note}</p>
    <div className="population-charts">
      <article className="population-chart-card">
        <h3>{labels.population}</h3>
        <div className="india-population-bars" role="img" aria-label={`${labels.population}: ${labels.male} 757 million, 51.9%; ${labels.female} 701 million, 48.1%`}>
          {populations.map((item) => <div className="india-population-column" key={item.className}>
            <strong>{item.value}M</strong>
            <div className={`india-population-bar ${item.className}`} style={{ height: `${item.value / 800 * 100}%` }} />
            <span>{item.label}</span>
            <small>{item.share}</small>
          </div>)}
        </div>
        <small className="population-chart-note">{labels.millions} · {labels.sexNote}</small>
      </article>
      <article className="population-chart-card">
        <h3>{labels.rates}</h3>
        <div className="india-rate-bars">
          {rates.map((item) => <div className="india-rate-row" key={item.className}>
            <div className="india-rate-label"><span>{item.label}</span><strong>{item.value}</strong></div>
            <div className="india-rate-track"><span className={`india-rate-bar ${item.className}`} style={{ width: `${item.value / 18 * 100}%` }} /></div>
          </div>)}
        </div>
        <small className="population-chart-note">{labels.perThousand} · {labels.rateNote}</small>
      </article>
    </div>
    <div className="population-table-wrap">
      <table className="population-table">
        <thead><tr><th>{labels.population}</th><th>{labels.populationValue}</th><th>{labels.share}</th></tr></thead>
        <tbody>
          {populations.map((item) => <tr key={item.className}><th scope="row">{item.label}</th><td>{item.value}</td><td>{item.share}</td></tr>)}
          <tr><th scope="row">{labels.total}</th><td>1,458</td><td>100.0%</td></tr>
        </tbody>
      </table>
    </div>
    <div className="population-table-wrap">
      <table className="population-table">
        <thead><tr><th>{labels.rates}</th><th>{labels.rateValue}</th></tr></thead>
        <tbody>{rates.map((item) => <tr key={item.className}><th scope="row">{item.label}</th><td>{item.value.toFixed(2)}</td></tr>)}</tbody>
      </table>
    </div>
  </section>;
}

function HistoryChart({ title, series, years, unit, range = false }) {
  const nums = series.map((v) => range ? Number(v[0].split('–')[0]) : Number(v[0]));
  const max = Math.max(...nums) * 1.08;
  const min = Math.min(...nums) * 0.9;
  const points = nums.map((value, i) => `${46 + i * 76},${154 - ((value - min) / (max - min)) * 112}`).join(' ');
  return <article className="population-chart-card">
    <h3>{title}</h3>
    <svg className="population-history-chart" viewBox="0 0 560 190" role="img" aria-label={title}>
      {[0, 1, 2, 3].map((i) => <g key={i}><line x1="38" x2="540" y1={42 + i * 37} y2={42 + i * 37} /><text x="2" y={46 + i * 37}>{(max - ((max - min) * i / 3)).toFixed(1)}</text></g>)}
      <polyline points={points} />
      {nums.map((value, i) => <g key={years[i]}><circle cx={46 + i * 76} cy={154 - ((value - min) / (max - min)) * 112} r="4"/><text className="population-point-label" x={46 + i * 76} y={Math.max(22, 141 - ((value - min) / (max - min)) * 112)} textAnchor="middle">{range ? series[i][0].split('–')[0] : value.toFixed(3)}</text><text x={46 + i * 76} y="178" textAnchor="middle">{years[i]}</text></g>)}
      <text x="535" y="17" textAnchor="end">{unit}</text>
    </svg>
    {range && <small className="population-chart-note">The line shows the lower end of each supplied estimate range; see the table for the full range.</small>}
  </article>;
}

function MetricTable({ title, data, copy }) {
  return <section className="population-panel"><h3>{title}</h3><div className="population-table-wrap"><table className="population-table"><thead><tr><th>{copy.indicator}</th><th>{copy.estimate}</th></tr></thead><tbody>{data.map(([key, value]) => <tr key={key}><th scope="row">{key}</th><td>{value}</td></tr>)}</tbody></table></div></section>;
}

function TopicSection({ title, items }) {
  return <section className="period-education population-topics"><span className="section-kicker">{title}</span><div className="period-education-grid">{items.map(([heading, text]) => <article className="education-card" key={heading}><h4>{heading}</h4><p>{text}</p></article>)}</div></section>;
}

export default function PopulationHealthGuide({ language = 'en' }) {
  const copy = populationHealthCopy[language] || populationHealthCopy.en;
  const billion = language === 'kn' ? 'ಬಿಲಿಯನ್' : language === 'hi' ? 'अरब' : 'billion';
  return <div className="population-guide" lang={language}>
    <h2>{copy.title}</h2><p>{copy.intro}</p>
    <section className="period-education"><span className="section-kicker">{copy.history}</span><p>{copy.historyNote}</p>
      <div className="population-charts">
        <HistoryChart title={copy.chartIndia} years={copy.years} series={copy.indiaHistory} unit={language === 'kn' ? 'ಬಿಲಿಯನ್' : language === 'hi' ? 'अरब' : 'billion'} range />
        <HistoryChart title={copy.chartWorld} years={copy.years} series={copy.worldHistory} unit={language === 'kn' ? 'ಬಿಲಿಯನ್' : language === 'hi' ? 'अरब' : 'billion'} />
      </div>
      <div className="population-table-wrap"><table className="population-table"><thead><tr><th>{copy.year}</th><th>{copy.india} · {copy.population}</th><th>{copy.india} · {copy.growth}</th><th>{copy.world} · {copy.population}</th><th>{copy.world} · {copy.growth}</th></tr></thead><tbody>{copy.years.map((year, i) => <tr key={year}><th scope="row">{year}</th><td>{copy.indiaHistory[i][0]} {billion}</td><td>{copy.indiaHistory[i][1]}%</td><td>{copy.worldHistory[i][0]} {billion}</td><td>{copy.worldHistory[i][1]}%</td></tr>)}</tbody></table></div>
    </section>
    <div className="population-metrics"><MetricTable title={copy.india2026} data={copy.indiaMetrics} copy={copy}/><MetricTable title={copy.world2026} data={copy.worldMetrics} copy={copy}/></div>
    <India2026Demographics language={language}/>
    <TopicSection title={copy.trendsTitle} items={copy.trends}/>
    <TopicSection title={copy.indiaRegTitle} items={copy.indiaReg}/>
    <TopicSection title={copy.globalRegTitle} items={copy.globalReg}/>
    <TopicSection title={copy.maternalTitle} items={copy.maternal}/>
    <TopicSection title={copy.indiaMaternalTitle} items={copy.indiaMaternal}/>
    <p className="education-note population-disclaimer">{copy.disclaimer}</p>
    <p className="education-note population-sources">{copy.sources}: <a href="https://population.un.org/wpp/" target="_blank" rel="noreferrer">UN World Population Prospects</a> · <a href="https://www.who.int/news-room/fact-sheets/detail/maternal-mortality" target="_blank" rel="noreferrer">WHO maternal mortality</a> · <a href="https://www.who.int/news-room/fact-sheets/detail/newborn-mortality" target="_blank" rel="noreferrer">WHO newborn mortality</a> · <a href="https://censusindia.gov.in/nada/index.php/catalog/45564" target="_blank" rel="noreferrer">India Civil Registration System report</a> · <a href="https://www.unicef.org/india/newborn-and-child-health-1" target="_blank" rel="noreferrer">UNICEF India newborn health</a></p>
  </div>;
}
