# Algae Bloom Risk Index

Algae Bloom Risk Index turns basic water chemistry into an early warning for fish-killing algal blooms. Enter nitrate, phosphate, temperature and dissolved oxygen, and it predicts bloom probability and oxygen loss with a clear risk level. Built by a team of 5 first-year IT students for Environmental Chemistry.

**Live site:** https://keerthana-sk381.github.io/Algae_Bloom_Risk_Index/

Project for Environmental Chemistry (2321CYB102T), Department of Chemistry, Easwari Engineering College (Autonomous), Chennai. Guided by Dr. N V Prabhu.

## Why we made this

When it rains, fertilizer from farms washes into nearby ponds, canals and lakes. The nitrogen and phosphorus in it make algae grow very fast. When the algae die, bacteria break them down and use up the oxygen in the water, and fish start dying. Some blooms also release toxins.

Lab tests can measure the nutrients accurately, but they take time and the numbers are hard for farmers and students to interpret. So the damage is usually noticed only after it has happened. We wanted a quick and simple way to answer one question: given the nutrient levels in this water, how likely is a bloom, and how badly could the oxygen drop?

## What the tool does

- Takes four inputs: nitrate-nitrogen, phosphate-phosphorus, water temperature and dissolved oxygen (DO)
- Checks the input ranges and warns about values that don't make sense
- Compares the N:P ratio with the Redfield ratio (about 7.2 : 1 by mass) to show which nutrient limits growth
- Calculates the bloom probability and the oxygen a bloom could use up
- Shows the predicted DO, a gauge, a Low / Moderate / High risk level and a short advice message
- Has a report page with our field data from 5 sites and a 6-week series, plus the test cases for the calculation

## How the model works

Each input is converted to a score between 0 and 1, and the scores are added up with weights. Phosphorus has the highest weight because it is usually the nutrient that limits algae in fresh water.

| Score | Formula | Weight |
|---|---|---|
| Nitrogen | N / 3 | 0.25 |
| Phosphorus | P / 0.2 | 0.30 |
| Temperature | (T - 15) / 15 | 0.15 |
| Oxygen | (8 - DO) / 6 | 0.10 |
| N:P ratio | 1 - abs(N:P - 7.2) / 7.2 | 0.20 |

Probability (%) = 100 x (weighted sum of the five scores)

Oxygen depletion (ppm) = 0.5 x (probability / 100) x DO

Predicted DO = DO - oxygen depletion

| Probability | Risk | Suggested action |
|---|---|---|
| Below 30% | Low | Routine monthly monitoring |
| 30% to 60% | Moderate | Weekly monitoring, delay fertilizer before rain |
| Above 60% | High | Daily DO checks, stop nutrient inflow, aerate, inform authorities |

Worked example: N = 2 ppm, P = 0.15 ppm, temperature = 29 C and DO = 4.5 ppm gives about 62% (High risk). The predicted DO drops to about 3.1 ppm, which is below what most fish tolerate.

## What we found

We sampled 5 sites around a farming area, once in dry weather and once within 24 hours after rain. We also monitored the farm drainage channel (site S2) every week for 6 weeks.

- The reference pond (S1) stayed at Low risk, about 20% in dry weather.
- At the farm drainage channel, risk rose from about 52% (Moderate) in dry weather to about 81% (High) after rain, and the predicted DO fell to about 2.3 ppm.
- The sites that receive drainage water (S2, S3, S4) all moved into the High range after rain.
- N:P was above 7.2 at every site, so phosphorus is the nutrient to control first.
- At S2 the chlorophyll-a peak came about a week after the nutrient peak, which is the delay we expected.

## Project files

| File | What it is |
|---|---|
| index.html | The web page |
| style.css | Styling (works in light and dark mode) |
| script.js | The risk model, validation and all the charts |

## Running it on your computer

Download the repository and open `index.html` in any browser.

```
git clone https://github.com/keerthana-sk381/Algae_Bloom_Risk_Index.git
```

## Planned: sensor verification

The next step is an ESP32 sensor module with chlorophyll/algae, turbidity, pH, dissolved oxygen and temperature sensors, to check the predictions directly in the water. A High prediction would count as verified when at least 3 of these 4 signs agree: chlorophyll-a of 10 ug/L or more, turbidity up by more than 50%, pH of 8.5 or more, and early-morning DO below 5 ppm.

## Limitations

- The scores and weights are simplified assumptions for learning. They have not been fitted to a large data set.
- The model ignores light, water flow, depth and sediment phosphorus.
- We only had a small number of sites and a short monitoring period.
- This is an educational tool, not a replacement for proper water testing.

## Team

- Keerthana S
- Keerthana S
- Kevin Petersen
- Kirushnapriya
- Kiruthika M

## References

- US EPA, Nutrient Pollution: The Effects on the Environment
- USGS Water Science School, Dissolved Oxygen and Water
- NOAA National Ocean Service, Harmful Algal Blooms
- Redfield, A. C. (1958), The biological control of chemical factors in the environment
- Schindler, D. W. (1977), Evolution of phosphorus limitation in lakes
- OECD (1982), Eutrophication of Waters
- APHA, AWWA, WEF (2017), Standard Methods for the Examination of Water and Wastewater, 23rd edition
