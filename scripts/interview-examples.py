"""Run only the checked-in Python lessons. Record a short trace of each first example."""
import ast
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'src/features/start'
DATA = json.loads((ROOT / 'interviewPrograms.json').read_text(encoding='utf-8'))
TRACES = ROOT / 'interviewTraces.json'


def load_program(slug, example):
    namespace = {}
    exec(compile('\n'.join(example['lines']), slug, 'exec'), namespace)
    return namespace['solve']


def snapshot(frame):
    fields = []
    for name, value in frame.f_locals.items():
        if name.startswith('_') or callable(value) or name.startswith('.'):
            continue
        if type(value) not in (int, float, str, list, tuple, dict, bool, type(None)):
            continue
        text = repr(value)
        if ' at 0x' in text or '{' in text and type(value) != dict:
            continue
        fields.append(f'{name} = {text[:60] + "…" if len(text) > 60 else text}')
    return '\n'.join(fields[-5:])


def run(slug, example):
    solve = load_program(slug, example)
    frames = []

    def trace(frame, event, result):
        if frame.f_code.co_filename != slug:
            return None
        if event == 'line' and not frame.f_code.co_name.startswith('<') and len(frames) < 24:
            frames.append([frame.f_lineno, frame.f_code.co_name, snapshot(frame)])
        return trace

    for index, (call, expected) in enumerate(example['cases']):
        expression = ast.parse(call, mode='eval').body
        assert isinstance(expression, ast.Call) and expression.func.id == 'solve'
        args = [ast.literal_eval(arg) for arg in expression.args]
        try:
            if index == 0:
                sys.settrace(trace)
            actual = solve(*args)
        finally:
            sys.settrace(None)
        assert repr(actual) == expected, (slug, call, actual, expected)
    assert frames, slug
    return frames


if __name__ == '__main__':
    traces = {slug: run(slug, example) for slug, example in DATA['programs'].items()}
    if '--write' in sys.argv:
        lines = [json.dumps(key) + ': ' + json.dumps(rows, ensure_ascii=False) for key, rows in traces.items()]
        TRACES.write_text('{\n' + ',\n'.join(lines) + '\n}\n', encoding='utf-8')
    else:
        saved = json.loads(TRACES.read_text(encoding='utf-8'))
        assert saved.keys() == traces.keys()
        # CPython trace events can change between releases. Compare the captured
        # steps on the authoring version and rerun output checks everywhere.
        if sys.version_info[:2] == (3, 12):
            for key, rows in traces.items():
                assert saved[key] == rows, (key, 'Refresh traces with Python 3.12 after reviewing the change')
    print(f"Checked {len(traces)} programs and {sum(len(p['cases']) for p in DATA['programs'].values())} cases")
