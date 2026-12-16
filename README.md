# Foldscope

**Can two different waves leave exactly the same samples?** This browser lab plots a sine wave and its folded counterpart, then measures the spectrum of the sampled record.

![750 Hz and its signed alias at a sample rate of 1 kHz](diagram.svg)

Open **index.html** directly. No server, microphone or install is required.

| Experiment | Change one thing | What to look for |
| --- | --- | --- |
| Mirror tone | Set the sample rate to 2,000 Hz | The two curves merge when 750 Hz falls below Nyquist. |
| Vanishing sine | Move phase from 0° to 90° | An all-zero record becomes alternating +1 and −1. |
| Spectral leakage | Change 215 Hz to 250 Hz | Energy concentrates in one frequency bin. |

## Behind the plot

For sampling rate R and input frequency f, the signed alias is

`f − R × floor(f / R + 0.5)`

It differs from the input by a whole number of sample rates. At each sample time, this adds or removes whole cycles. The sign matters for phase, even though the readout reports the magnitude.

The top panel shows 16 sample points. The lower panel uses a direct discrete Fourier transform of 128 samples and a rectangular window. Bin spacing is R / 128. The display doubles positive-frequency magnitudes except at Nyquist and leaves DC unchanged. An off-bin tone can leak into adjacent bins.

**Export** writes the sample index, time in seconds and normalized amplitude. At the default 1,000 Hz rate, row 127 is at 0.127 seconds.

## Test the model

Run `node --test` with Node.js 20+. The tests cover repeated folding, arbitrary phase, DC, the Nyquist boundary and odd/even record lengths.

This model assumes ideal point sampling of one noiseless sine. A next experiment is to compare rectangular and Hann windows using the same off-bin tone.
