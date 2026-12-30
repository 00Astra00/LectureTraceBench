# LectureTraceBench

LectureTraceBench: A Bilingual Benchmark for Evidence-Driven Question Answering on Long Lecture Videos

[Interactive website](https://00astra00.github.io/LectureTraceBench/) · [Data card](DATA_CARD.md)

![LectureTraceBench dataset composition](assets/composition.jpg)

## Dataset

**[Download data, model outputs and code](LectureTraceBench.zip)** · [Timed subtitles and OCR samples](LectureTraceBench-transcripts.zip)

Extract LectureTraceBench.zip to use the directories below. The companion archive covers 320 test recordings with timed subtitles and 26 with OCR samples. The media catalogue links to all source recordings.


There are 6,531 open-ended questions in Chinese and English from 600 lectures. The training, validation and original test sets contain 2,719, 321 and 3,491 questions respectively. The 2,476 reviewed test questions are a subset of the original test set.

| Directory | Contents |
| --- | --- |
| data | Lecture catalogue with recording links, course splits, question text, reference answers and one or two time intervals per question |
| annotations | Independent ratings, final decisions and reviewer agreement |
| evaluation | Predictions and text verdicts for 19 systems, human aggregates, grader calibration and controlled experiments |
| code | Offline scoring, question routing, retrieval, tool execution and evidence selection |

See [the data card](DATA_CARD.md) for units, study protocols and terms. The 600 lecture recordings are linked via data/lectures.jsonl. No video binaries are bundled.

## Code

![Routed-Fusion retrieval architecture](assets/retrieval.jpg)


Run these commands from the extracted directory with Python 3.10 or later. Scoring uses the standard library and saved outputs.

~~~sh
python code/score.py --scope full
python code/score.py --scope reviewed
python code/score.py --scope evidence
python code/score.py --scope gemini
python code/score.py --scope human
~~~

The reviewed results use the same predictions with the reviewed references. For Trace-SFT in the paired experiment, the score should be 101 of 240 with retrieved passages and 139 of 240 when the inputs cover the reference evidence. The difference is 38 additional correct answers.

To fit the question-only router, install scikit-learn and run python code/question_router.py. For new inference, see code/METHODS.md inside the archive for required external models, media readers and indexes. The package includes no model weights, private clients or API credentials.

## Replication

GPT Terra uses GPT-5.6 Terra for text questions and GPT-6.1 Terra for timestamp questions with explicit cue-localization instructions.

Gemini 3.8 Flash answered 134 of 240 questions correctly with retrieved passages (55.83%) and 171 with supplied evidence (71.25%). The data card describes the two evidence conditions and the timestamp protocol.

## Terms

The benchmark annotations are distributed under CC BY-NC 4.0, subject to source-specific terms. The benchmark code uses Apache-2.0. Recording rights remain with the original owners. The website uses Lucide icons under the [included license](lucide-LICENSE.txt).
