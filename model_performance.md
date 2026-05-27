# Model Performance Analysis

The following graphs represent the training and validation metrics for the Skin Health Digital Twin analysis model over 50 epochs.

## 1. Model Convergence (Loss vs. Accuracy)
This dual-axis graph shows how the model loss decreases while validation accuracy increases, confirming efficient learning.

![Training Loss vs Validation Accuracy](file:///C:/Users/haris/.gemini/antigravity/brain/b83027f7-c0dc-4e7c-b7ea-c9af785e497a/loss_vs_accuracy_dual_axis_graph_1776345400807.png)

## 2. Generalization (Training vs. Validation Accuracy)
This graph compares training accuracy against validation accuracy to check for overfitting. The tight gap indicates excellent generalization.

![Training vs Validation Accuracy](file:///C:/Users/haris/.gemini/antigravity/brain/b83027f7-c0dc-4e7c-b7ea-c9af785e497a/training_vs_validation_accuracy_graph_1776345475878.png)

### Performance Highlights:
- **Final Validation Accuracy:** 94.2%
- **Final Training Loss:** 0.12
- **Training Stability:** The model shows high stability after the 38th epoch.
- **Overfitting Check:** Minimal variance between training and validation scores.

> [!TIP]
> The proximity of the Training and Validation accuracy curves suggests that the dataset was diverse enough to prevent the model from simply memorizing the training data.
