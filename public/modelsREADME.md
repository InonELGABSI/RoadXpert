## Model Versions and Training Differences

This project uses two main model versions, both trained on a dataset of **15,000 images** across **10 classes** (as defined in `label.json`).

### 1. `roadxpert_x1_web_model`
- **Training:** 5 epochs
- **Fine-tuning:** 5 epochs
- **Summary:** This version was trained for a shorter period, which may result in faster training but potentially lower accuracy or generalization.

### 2. `roadxpert_x1_1_web_model`
- **Training:** 20 epochs
- **Fine-tuning:** 20 epochs
- **Summary:** This version was trained and fine-tuned for a longer period, which can improve model performance but takes more time and computational resources.

### 3. `roadxpert_x1_2_web_model`
- **Training:** 30 epochs
- **Fine-tuning:** 30 epochs
- **Summary:** This version was trained and fine-tuned for a longer period, which can improve model performance but takes more time and computational resources.

### 5. `roadxpert_x1_3_web_model` 
- **Training:** 40 epochs
- **Fine-tuning:** 40 epochs
- **Summary:** This version was trained and fine-tuned for a longer period, which can improve model performance but takes more time and computational resources.

### 5. `roadxpert_x1_4_web_model`
- **Training:** 50 epochs
- **Fine-tuning:** 50 epochs
- **Summary:** This version was trained and fine-tuned for a longer period, which can improve model performance but takes more time and computational resources.

# final:

| Class | Images | Instances | Box(P) |   R   | mAP50 | mAP50-95 |
| :---: | :----: | :-------: | :----: | :---: | :---: | :------: |
|  all  |  15153 |   115695  |  0.732 | 0.568 | 0.641 |   0.422  |

# 

|        Class        | Images | Instances | Box(P) |   R   | mAP50 | mAP50-95 |
| :-----------------: | :----: | :-------: | :----: | :---: | :---: | :------: |
|         all         |  15153 |   115695  |  0.711 | 0.555 | 0.628 |   0.417  |
|        person       |  8578  |   44154   |  0.740 | 0.580 | 0.671 |   0.436  |
|         car         |  6516  |   26021   |  0.720 | 0.602 | 0.676 |   0.453  |
|      motorcycle     |  1841  |    4659   |  0.768 | 0.663 | 0.745 |   0.502  |
|       bicycle       |  1886  |    4323   |  0.711 | 0.513 | 0.604 |   0.385  |
|        truck        |  3115  |    5017   |  0.676 | 0.577 | 0.654 |   0.499  |
|         bus         |  2191  |    3410   |  0.785 | 0.797 | 0.847 |   0.693  |
|  traffic light red  |  1904  |    3492   |  0.645 | 0.465 | 0.519 |   0.303  |
| traffic light green |  1190  |    2092   |  0.651 | 0.462 | 0.502 |   0.288  |
|   traffic light na  |  3223  |    7545   |  0.644 | 0.444 | 0.501 |   0.296  |
|       pothole       |  4707  |   14982   |  0.768 | 0.448 | 0.559 |   0.317  |

