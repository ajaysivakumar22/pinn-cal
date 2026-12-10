import Plotly from 'plotly.js/lib/core';
import scatter from 'plotly.js/lib/scatter';
import scattergl from 'plotly.js/lib/scattergl';
import bar from 'plotly.js/lib/bar';
import histogram from 'plotly.js/lib/histogram';
import createPlotlyComponent from 'react-plotly.js/factory';

Plotly.register([scatter, scattergl, bar, histogram]);

const PlotlyPlot = createPlotlyComponent(Plotly);

export default PlotlyPlot;
