"""Check the public web summary against the published results without model calls."""
from collections import Counter
import csv
from itertools import combinations, takewhile
import json
from pathlib import Path
import re
import unittest

import numpy as np

from goodcodebench.leaderboard import exact_mcnemar_p


ROOT = Path(__file__).resolve().parents[1]


class TestPublishedResults(unittest.TestCase):
    def test_page_counts_match_results(self):
        page = json.loads((ROOT / 'docs/data/benchmark_data.json').read_text(encoding='utf-8'))
        summary = page['summary']
        with (ROOT / 'leaderboard/leaderboard.csv').open(encoding='utf-8', newline='') as f:
            models = list(csv.DictReader(f))
        with (ROOT / 'leaderboard/axis3_runs.csv').open(encoding='utf-8', newline='') as f:
            runs = list(csv.DictReader(f))
        self.assertEqual([m['model_id'] for m in models], [m['model_id'] for m in page['leaderboard']])
        for row, model in zip(models, page['leaderboard']):
            self.assertEqual(model['open_weight'], row['type'] == 'Open-weight')
            for field, key in [('c', 'gate1_passed'), ('u3', 'resolved_3of3'), ('abort', 'gate1_abort'),
                               ('scope_fail', 'gate1_scope_fail'), ('test_fail', 'gate1_test_fail')]:
                self.assertEqual(model[field], int(row[key]), row['model_id'])

        votes = Counter(int(r['votes_3j']) for r in runs)
        partition = summary['judge_partition']
        self.assertEqual(partition['resolved_3of3'], votes[3])
        self.assertEqual(partition['other_single_veto'] + partition['astra_only_veto'], votes[2])
        self.assertEqual(partition['lone_approval'], votes[1])
        self.assertEqual(partition['unanimous_reject'], votes[0])
        for name in ('other_single_veto', 'lone_approval'):
            self.assertEqual(sum(summary['judge_partition_details'][name].values()), partition[name])

        task_ids = [t['id'] for t in page['tasks']]
        resolved = {(r['model_id'], r['task_id']) for r in runs if r['votes_3j'] == '3'}
        outcomes = [np.array([(m['model_id'], t) in resolved for t in task_ids]) for m in models]
        ps = sorted(exact_mcnemar_p(a, b)[2] for a, b in combinations(outcomes, 2))
        adjusted = (p * (len(ps) - i) for i, p in enumerate(ps))
        self.assertEqual(summary['mcnemar_total_pairs'], len(ps))
        self.assertEqual(summary['mcnemar_sig_pairs'], len(list(takewhile(lambda p: p < 0.05, adjusted))))

        n_open = sum(m['type'] == 'Open-weight' for m in models)
        total = sum(int(m['tasks']) for m in models)
        expected = dict(n_models=len(models), n_runs=total, gate1_total=len(runs),
                        resolved_total=votes[3], traps_total=len(runs) - votes[3])
        for key, value in expected.items():
            self.assertEqual(summary[key], value, key)
        stats = dict(summary, open_weight=n_open, proprietary=len(models) - n_open,
                     high_gate1=sum(int(m['gate1_passed']) >= 92 for m in models),
                     gate1_failures=total - len(runs), two_votes=votes[2], one_vote=votes[1], zero_votes=votes[0])
        for key, field in [('aborts', 'gate1_abort'), ('scope_failures', 'gate1_scope_fail'),
                           ('test_failures', 'gate1_test_fail')]:
            stats[key] = sum(int(m[field]) for m in models)
        html = (ROOT / 'docs/index.html').read_text(encoding='utf-8')
        for key, value in re.findall(r'data-stat="(\w+)">([^<]+)<', html):
            self.assertEqual(float(value.replace(',', '')), stats[key], key)
