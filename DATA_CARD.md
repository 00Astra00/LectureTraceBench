# LectureTraceBench Data Card

## Collection and splits

A lecture is one recording. A course is the series it belongs to. We assign whole courses to splits to reduce overlap in lecture content across training and evaluation.

| Split | Lectures | Chinese questions | English questions | Total questions |
| --- | ---: | ---: | ---: | ---: |
| Training | 248 | 1,629 | 1,090 | 2,719 |
| Validation | 32 | 241 | 80 | 321 |
| Test | 320 | 3,002 | 489 | 3,491 |
| Total | 600 | 4,872 | 1,659 | 6,531 |

The 320 test lectures come from 40 held-out courses in 18 disciplines. The lecture manifest identifies recordings on Bilibili and provides original course sources and license information where available. The training split includes all 248 selected training lectures in the same manifest.

## Question construction

The question generator receives frames, timed subtitles and text read from slides or the board. It proposes questions and answers anchored to a 30-second passage or to a pair of passages. Format, answer consistency, duplication and task-specific checks retain 3,491 of 11,232 test candidates.

- **Detail** questions ask the viewer to identify a specific fact, expression or observation.
- **Reasoning** questions ask for an explanation grounded in one passage.
- **Cross-segment** questions combine evidence from two passages. Their windows are separated by at least five minutes. We check that the answer requires both.
- **Timestamp** questions ask when an event first occurs. The reference is a time in seconds from the start of the lecture.

The test has 1,092 detail, 1,274 reasoning, 948 cross-segment and 177 timestamp questions. The visual tag marks questions that draw on the image.

## Fields

Each question has a release identifier, lecture and course identifiers, split, language, discipline, task, question, reference answer, and evidence intervals in seconds. `visual_required` is the visual tag. Timestamp references use numeric seconds. Non-timestamp references use text.

`lectures.jsonl` records distribution and original source links separately. The recording page and duration describe the lecture used for the questions. A missing original license field means the source listing does not declare a license in the collected metadata.

## Review and human evaluation

Four annotators worked in rotating pairs. Two reviewers independently assessed each of the 3,491 test questions for answerability, evidence support and clarity. Each criterion may be yes, no or uncertain. Agreement before adjudication was 3,240/3,491 for answerability, 3,176/3,491 for support and 3,473/3,491 for clarity. Nominal Krippendorff’s alpha was .788, .785 and .278 respectively. The two ratings are presented without reviewer IDs.

The original test contains 3,491 questions. The reviewed analysis retains 2,476 of them, applies 13 timestamp reference corrections and sets aside 1,014 excluded questions and one question with an unresolved rating. The two scopes use the same question identifiers.

For the human baselines, two respondents answered each of 300 questions in each access condition. H-full allowed ten minutes to use the full lecture. H-oracle provided reference evidence. The release gives the common question list and aggregate accuracy and agreement.

## Evaluation

GPT-6 Astra is the primary text grader. Qwen3-VL-32B-Instruct-AWQ and Claude Sonnet 5.5 independently grade the same responses. Majority accepts a response when at least two of the three accept it. Timestamp predictions are correct within 10 seconds of the reference, including the endpoints. Missing predictions count as incorrect. In the paired evidence experiment, Trace-SFT and Gemini 3.8 Flash each receive three passages selected by Window-RAG or three passages covering the reviewed reference intervals. GPT-6 Astra grades all 960 answers blind to the condition.

## Source terms

Benchmark annotations use CC BY-NC 4.0, subject to applicable source-specific terms. The benchmark code uses Apache-2.0. Recordings and source materials retain the terms of their original owners. The release uses links to the corresponding recording pages.

## Human and system results

Each of the 19 systems has one prediction record per original question. Score the reviewed subset by matching question IDs to reviewed references. Use the saved text verdicts and recompute event-time scores from the parsed seconds. The human sample has 300 questions, of which 210 remain after review. The file human.csv reports both scopes and the 143 reviewed text questions separately. Only aggregate human scores and anonymous review labels are included.

The grader calibration table uses 200 responses. The manuscript counts one unresolved response as negative. Some lecture passages and answers mention contact details. Email addresses and mobile numbers matching the redaction patterns have been masked in this distribution. Scores are based on the original answers.

## Evidence studies

- paired_evidence.jsonl contains two answers per question, with both sets of windows. The field reviewed refers to the input that covers the reference evidence. The summary tables call this condition audited.
- passage_control.jsonl contains six conditions on 80 cross-segment questions, including the question alone, neither passage, the first or second alone, both passages, and both with subtitles only. Compare these conditions within this control because its window and token rules differ from the main paired experiment.
- routing.jsonl compares supplied annotations with predictions from question text alone. The classifier uses independent logistic regressions on character n-grams. Sampling matches describe the frame offsets.
- retrieval_windows.jsonl records selected windows in seconds. Full coverage requires every reference interval to be contained in the union of selected windows. Overlap requires a positive duration of overlap with each reference.
- timestamp_replay.jsonl records the original estimate (baseline), nearest subtitle cue, OCR-based estimate and the complete refinement (full). Use corrected references for the 160 retained events.

## Paired replication and timestamp scoring

- The Gemini 3.8 Flash replication uses the same 240 question IDs, window selections, frame samples and subtitle excerpts as Trace-SFT. It uses one final answer per input, temperature zero and a 2,048-token generation limit. We retried requests that failed or returned incomplete responses. GPT-6 Astra saw the question, reference and response without the condition label. The 512-token limit applies to subtitle selection using the original tokenizer. The two answerers tokenize the same inputs differently.
- The GPT Terra row combines 3,314 GPT-5.6 Terra text responses with 177 GPT-6.1 Terra timestamp responses. Each prediction records the answering model. All other systems use their archived responses. The timestamp parser in code/timestamp.py accepts an explicit position or the start of a single interval. Conflicting times without a clear answer and non-temporal quantities do not count as valid predictions. Missing predictions count as misses. The primary tolerance is ten seconds inclusive.
- The timestamp retest uses a cue-localization instruction and a numeric JSON field. We retained the original question IDs and anchor sets, with eight sampled frames and the same subtitle sample per recording. The GPT-6.1 Terra timestamp responses enter the GPT Terra row. The GPT-6.1 Sol retest is a separate diagnostic. The main Sol row uses its original responses.
- evaluation/timestamp_prompts.jsonl and evaluation/timestamp_retest.jsonl contain the retest inputs and predictions. evaluation/timestamp_results.csv reports the denominator, valid outputs and hits for each scope. The reviewed set uses the reviewed anchors.
- evaluation/gemini_paired_evidence.jsonl and evaluation/gemini_paired_results.json contain item-level results and bootstrap estimates. Intervals use 10,000 cluster draws with replacement.
