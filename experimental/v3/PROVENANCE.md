# PINN-Cal V3 — Reconstruction Provenance

## 1. Recovery Status

This package contains a reconstructed V3 model, not the original historical V3 checkpoint.

The original checkpoint was not recovered. The reconstructed model was trained using the recovered V3 architecture and reproduced physics dataset.

## 2. Model Architecture

- Model: PINNCalV3
- Input features: 130
- Hidden layers: 256, 128, 64
- Output features: 128
- Activation: ReLU
- Batch normalization: Yes
- Dropout: 0.2
- Trainable parameters: 83,904

## 3. Reconstructed Training Record

- Best checkpoint: `pinn_cal_final_best.pth`
- Last checkpoint: `pinn_cal_final_last.pth`
- Best epoch: 40
- Best validation loss: 0.09024790
- Final training loss: 0.07716257
- Final validation loss: 0.09420228
- Training device: CUDA
- Recorded duration: approximately 59.1 seconds

## 4. Checkpoint Integrity

**Best checkpoint SHA256**

`c22de35c719b7c04d43e82ecf21d772d1ca55ca7f1038740963493cbc27a7ea1`

**Last checkpoint SHA256**

`1e6da564eb9a289884e3f5b5732c27a2183ed6f3dc9e7a192e892af9f9bb3431`

**Original historical checkpoint reference SHA256**

`5edc7d62cd7db7a655c580a42b4d70b649a0868cac62e503abd7d744d7936eb8`

The historical hash is a reference to the original checkpoint, not the reconstructed model.

## 5. Dataset Provenance

| Dataset | Samples | SHA256 |
|---|---:|---|
| Training | 800 | `4b0ef828c674c52dae7d535f5c1f31accbe33fcbb2bd5e28b8a3f2f7f07514e3` |
| Validation | 200 | `023cc00624dc1aaf8cd1af93680fb0580e4c742a97cf9471013d6da05dfc292b` |
| Test | 200 | `00670ac08b808606903d763234fac0d7c6e0d1958771d9af66f723d41de7e432` |

The packaged test dataset was verified byte-for-byte against the separately recovered dataset referenced by the evaluation record.

## 6. Reconstructed V3 Test Evaluation

Evaluation: reconstructed best checkpoint on the recovered frozen test dataset.

Sample count: 200.

| Metric | Result |
|---|---:|
| NMSE | -7.75818153 dB |
| Phase error | 16.19825548° |
| Gain error | 1.70440802 dB |
| Relative error | 36.74426243% |
| Pointing error | 0.04713565° |
| Beam correlation | 0.99711908 |
| 3 dB beamwidth | 1.94098118° |
| PSLL | -12.32131950 dB |

Source: `results/reconstructed_v3_test_metrics.json`.

## 7. Historical Prediction Comparison

| Metric | Result |
|---|---:|
| Test samples | 200 |
| Coefficients per sample | 64 |
| Mean absolute difference | 0.02250947 |
| RMSE | 0.02690377 |
| Maximum absolute difference | 0.12030695 |
| Relative prediction error | 2.82676405% |
| Prediction difference NMSE | -30.97420882 dB |
| Complex prediction correlation | 0.99960039 |

These results indicate close prediction agreement, not exact checkpoint recovery.

Source: `results/v3_prediction_comparison.json`.

## 8. Integrity Verification

Ten packaged files were compared against their recovery-snapshot originals using SHA256:

- Two reconstructed checkpoints
- Three datasets
- Two source files
- Reconstructed test metrics
- Reconstructed test predictions
- Historical prediction comparison

Result: 10/10 matching files.

## 9. Scientific Limitations

- The reconstructed checkpoint is not the original historical V3 checkpoint.
- Prediction similarity does not establish identical model weights.
- Reported test metrics describe the reconstructed checkpoint on the recovered frozen test dataset.
- The test dataset must remain reserved for evaluation, not model fitting or hyperparameter selection.
- Results are simulation-based and do not constitute physical antenna validation.
- Historical comparison does not prove exact reproduction.

## 10. Package Structure

```text
experimental/v3/
├── PROVENANCE.md
├── models/
├── data/
├── src/
└── results/
```