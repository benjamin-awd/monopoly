window.BENCHMARK_DATA = {
  "lastUpdate": 1798707711476,
  "repoUrl": "https://github.com/benjamin-awd/monopoly",
  "entries": {
    "monopoly CLI performance": [
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "0975cb7d696de62a40603c11e671e2471ccb2655",
          "message": "ci(perf): single-runner comparison, noise-aware gate, main history\n\n- Run current vs main in one hyperfine invocation on one runner to\n  eliminate cross-machine variance and halve CI cost.\n- Fail the regression gate only when a slowdown is >20% AND exceeds 2x\n  the combined measurement noise; keep the 10s absolute ceiling.\n- Add performance-history workflow: benchmark main on push/weekly and\n  append to gh-pages via github-action-benchmark for trend tracking.",
          "timestamp": "2026-09-04T09:56:06+08:00",
          "tree_id": "e18868e864c4b3067d32f98106c8966d010f8045",
          "url": "https://github.com/benjamin-awd/monopoly/commit/0975cb7d696de62a40603c11e671e2471ccb2655"
        },
        "date": 1788487037833,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8749728383200001,
            "range": "± 0.009270307266371595",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.6368267630800002,
            "range": "± 0.02453702948528775",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "13898d39710d94b05c95e6d914554141d6fd4ef0",
          "message": "fix(dbs): raise consolidated transaction_bound to 230\n\nLater pages of a DBS consolidated statement indent the transaction\ntable further right than the first page. In a 2026 statement the\nBalance column drifts across pages (210 -> 223 -> 234), pushing the\nwithdrawal/deposit amount column to col 223 on a later page. With the\nprevious transaction_bound=220 the \"Interest Earned\" deposit on that\npage was discarded as beyond-boundary, dropping one transaction and\nfailing the safety check by exactly 0.08.\n\nRaise the bound to 230 so real amounts (max observed col 223) are kept\nwhile balance-only summary lines (amount col 239+) are still rejected.",
          "timestamp": "2026-09-05T15:01:08+08:00",
          "tree_id": "75ded790870f7ac9ce9c0f44fb3f0407b64f5faf",
          "url": "https://github.com/benjamin-awd/monopoly/commit/13898d39710d94b05c95e6d914554141d6fd4ef0"
        },
        "date": 1788591744793,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.7111791027600001,
            "range": "± 0.011352244809188554",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.2815120903600001,
            "range": "± 0.0075525552784630095",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "04774cad2b6d28ac2d83896cf9a4d3eb37c06efd",
          "message": "chore: add .envrc",
          "timestamp": "2026-09-05T15:05:15+08:00",
          "tree_id": "c31d076397d8cb537b75d5b6d7da57ab1aa98b6d",
          "url": "https://github.com/benjamin-awd/monopoly/commit/04774cad2b6d28ac2d83896cf9a4d3eb37c06efd"
        },
        "date": 1788591998854,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8970472593000001,
            "range": "± 0.014213060684535548",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.73427053978,
            "range": "± 0.051659340399575475",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "565c8488d939a3bdf47224b1cb0236f15828d3c1",
          "message": "fix(standard_chartered): detect OpenPDF-generated statements\n\nSC switched its PDF generator from iText to OpenPDF, changing the\nproducer metadata from \"iText\" to \"OpenPDF 2.0.2\". The single\nidentifier group required producer=\"iText\", so newer statements failed\ndetection and fell back to the generic handler.\n\nAdd a second identifier group for the OpenPDF producer rather than\nloosening the existing one, per the repo convention.",
          "timestamp": "2026-09-05T15:19:39+08:00",
          "tree_id": "df6e9c96fd2afe3af24702825fa200bdfcde47ea",
          "url": "https://github.com/benjamin-awd/monopoly/commit/565c8488d939a3bdf47224b1cb0236f15828d3c1"
        },
        "date": 1788592845182,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.7803547047400002,
            "range": "± 0.01335364438837055",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.4870803372399999,
            "range": "± 0.028883033788090682",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "154055034bd3cd4245ba1e17e7c46d545d48f2ab",
          "message": "feat!: rename polarity to direction with normalized credit/debit values\n\nRename the credit/debit indicator from `polarity` to `direction` throughout\n(field, config flags, regex groups, Columns, SharedPatterns, methods) and\nnormalize the JSON value to \"credit\"/\"debit\" instead of the raw bank markers\n(CR/DR/+/-). Harden generate_hash to hash an explicit field list rather than the\ndataclass repr, so future Transaction fields never churn filenames; add a pinned\ntest (the mocked fixture could not catch this).\n\nBREAKING CHANGE: JSON field `polarity` is now `direction` with values\n\"credit\"/\"debit\"; StatementConfig.transaction_auto_polarity and\nMultilineConfig.multiline_polarity are renamed to *_direction; and the statement\nfilename hash changes once (generate_hash no longer uses the dataclass repr).",
          "timestamp": "2026-09-05T15:59:16+08:00",
          "tree_id": "ec849bf00be133415e3cd7c5c935755f77432b46",
          "url": "https://github.com/benjamin-awd/monopoly/commit/154055034bd3cd4245ba1e17e7c46d545d48f2ab"
        },
        "date": 1788595256996,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.56994998142,
            "range": "± 0.033989323091303404",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.98874821672,
            "range": "± 0.019186325869698758",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "ebeef07fb8143f7bb688e31bd30fd3daf08071b7",
          "message": "chore(dev): harden worktree uv provisioning\n\n- pre-commit pytest: uv run --locked (fail on stale lockfile, not silent)\n- .envrc: idiomatic uv+direnv (watch_file + uv sync --locked + PATH_add)\n  instead of source .venv/bin/activate\n- new-worktree.sh: drop uv sync (now .envrc's job), reuse existing\n  branches, and run 'direnv allow' after creation",
          "timestamp": "2026-09-05T16:11:01+08:00",
          "tree_id": "fddbcd37f4bfb90829e06d7c85e2b60cdd1121d6",
          "url": "https://github.com/benjamin-awd/monopoly/commit/ebeef07fb8143f7bb688e31bd30fd3daf08071b7"
        },
        "date": 1788595933026,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.85406824952,
            "range": "± 0.005562195125113322",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.69025868058,
            "range": "± 0.02931495170300121",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "41898282+github-actions[bot]@users.noreply.github.com",
            "name": "github-actions[bot]",
            "username": "github-actions[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "2e62978e7d5eb447086387be69252c9af810122f",
          "message": "chore(main): release 0.22.0",
          "timestamp": "2026-09-05T16:53:29+08:00",
          "tree_id": "ceb1151130abb0950cdffdeb02fe89c0c0c5ad8e",
          "url": "https://github.com/benjamin-awd/monopoly/commit/2e62978e7d5eb447086387be69252c9af810122f"
        },
        "date": 1788598479524,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.9408512544200003,
            "range": "± 0.0212379713003209",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.75356878472,
            "range": "± 0.02398528174575492",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "fef1edd8d2d03d76e9161e10aca99c069999524c",
          "message": "docs: drop removed /commit skill from CLAUDE.md skills table",
          "timestamp": "2026-09-05T17:14:43+08:00",
          "tree_id": "d6f4ac354b93d29f77f2a55a4e9d4cd140062cf5",
          "url": "https://github.com/benjamin-awd/monopoly/commit/fef1edd8d2d03d76e9161e10aca99c069999524c"
        },
        "date": 1788599762699,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6630888649200001,
            "range": "± 0.00343785218369185",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.25738004288,
            "range": "± 0.014104641241081382",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4157b8500c7a2a7d482f79899283295ee7af989b",
          "message": "Merge pull request #309 from benjamin-awd/execute/community-scalable-bank-coverage\n\nRemove git-crypt: test banks with synthetic text fixtures",
          "timestamp": "2026-09-05T17:22:07+08:00",
          "tree_id": "05ed1cb6ceebd53061e4880a674347569cdb29ee",
          "url": "https://github.com/benjamin-awd/monopoly/commit/4157b8500c7a2a7d482f79899283295ee7af989b"
        },
        "date": 1788600219266,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.7952972383000001,
            "range": "± 0.004451326200283481",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.77038023154,
            "range": "± 0.02025475537056594",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3c8677dc7e9676f26898ee0cb8583a50679ac18b",
          "message": "Merge pull request #312 from benjamin-awd/worktree-json-prev-balance\n\nfeat(serialize)!: split balance rows into top-level balances",
          "timestamp": "2026-09-05T18:47:51+08:00",
          "tree_id": "cb1323f498f793a91033da1afbaa61a5d161f608",
          "url": "https://github.com/benjamin-awd/monopoly/commit/3c8677dc7e9676f26898ee0cb8583a50679ac18b"
        },
        "date": 1788605385497,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.87359479388,
            "range": "± 0.004587719428780245",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.090559856920001,
            "range": "± 0.04099835876637752",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "91a33e42ef0463bf7013693ed1bc29b31703186e",
          "message": "Merge pull request #313 from benjamin-awd/refactor/kind-enum-and-parser-source\n\nrefactor: model transaction kind as an enum; bundle parser fixture inputs",
          "timestamp": "2026-09-05T20:40:19+08:00",
          "tree_id": "8b92039ff4143f692a32e3c3fc33e211350aa3cc",
          "url": "https://github.com/benjamin-awd/monopoly/commit/91a33e42ef0463bf7013693ed1bc29b31703186e"
        },
        "date": 1788612134406,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6724974750200001,
            "range": "± 0.009242320957874174",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.0740030906999998,
            "range": "± 0.038903696347718966",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dfff2fa2a835dcb49ff0f39016a5c04304f68fcc",
          "message": "Merge pull request #314 from benjamin-awd/execute/direction-enum-column-layout\n\nfix(statements): centralise direction markers and column geometry",
          "timestamp": "2026-09-05T21:26:37+08:00",
          "tree_id": "82496cedee393791737d4144d490e8a45abf3702",
          "url": "https://github.com/benjamin-awd/monopoly/commit/dfff2fa2a835dcb49ff0f39016a5c04304f68fcc"
        },
        "date": 1788614901368,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.86672545782,
            "range": "± 0.008774339770793959",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.0638492608000005,
            "range": "± 0.037929366730433324",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "748a90c3f8fe0cb439e37b6ca1cddae7a85acc58",
          "message": "Merge pull request #315 from benjamin-awd/execute/normalise-pattern-union\n\nrefactor(config): compile statement patterns once, at construction",
          "timestamp": "2026-09-05T22:09:19+08:00",
          "tree_id": "f1087712438fd71fa55e8f527e3cf3297ac58269",
          "url": "https://github.com/benjamin-awd/monopoly/commit/748a90c3f8fe0cb439e37b6ca1cddae7a85acc58"
        },
        "date": 1788617465613,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.48696084400000006,
            "range": "± 0.01863860648920868",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.2307352864200003,
            "range": "± 0.09377934148791023",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ab277275aebb3e458e8f8377cd5fb9aec029819f",
          "message": "Merge pull request #317 from benjamin-awd/execute/pipeline-and-dispatch\n\nrefactor: extract DateTransformer, split extraction, dedupe dispatch",
          "timestamp": "2026-09-05T22:35:42+08:00",
          "tree_id": "3380b6525d0ca35424da5c24e5de81ce801fe37c",
          "url": "https://github.com/benjamin-awd/monopoly/commit/ab277275aebb3e458e8f8377cd5fb9aec029819f"
        },
        "date": 1788619056112,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8843550179600002,
            "range": "± 0.008956405359731115",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.13266383564,
            "range": "± 0.015388779788093554",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bc5b26a5287056d7009e44d801a41600dbca1b3b",
          "message": "Merge pull request #319 from benjamin-awd/ci/speed-up-workflows\n\nci: speed up workflows (drop ocrmypdf, cache uv, cancel stale runs)",
          "timestamp": "2026-09-05T22:42:38+08:00",
          "tree_id": "a1e9e4dfa37a48a6c1319738edd93f6517fb634c",
          "url": "https://github.com/benjamin-awd/monopoly/commit/bc5b26a5287056d7009e44d801a41600dbca1b3b"
        },
        "date": 1788619467271,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.9441715329600001,
            "range": "± 0.018525918268891724",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.303298497959999,
            "range": "± 0.035103385543316414",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e46781cbb186a9cae9a88485f09b89ab76544536",
          "message": "Merge pull request #318 from benjamin-awd/execute/safety-check-abc\n\nrefactor(statements): share safety reconciliation, make BaseStatement abstract",
          "timestamp": "2026-09-05T22:47:17+08:00",
          "tree_id": "487b4a9355bca07f19854a867b652047fb7e922f",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e46781cbb186a9cae9a88485f09b89ab76544536"
        },
        "date": 1788619743165,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.9134575006600002,
            "range": "± 0.024423768554233918",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.13992487586,
            "range": "± 0.0739392913226659",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "623d0641a70202918b610d6bc49362900884bac7",
          "message": "Merge pull request #311 from benjamin-awd/release-please--branches--main--components--monopoly-core\n\nchore(main): release 0.23.0",
          "timestamp": "2026-09-05T22:58:54+08:00",
          "tree_id": "a9002168fbdd44a2c98243603a351c255c94d41e",
          "url": "https://github.com/benjamin-awd/monopoly/commit/623d0641a70202918b610d6bc49362900884bac7"
        },
        "date": 1788620435994,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.9346207185600001,
            "range": "± 0.010816506352635064",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.257296923299999,
            "range": "± 0.09162504666052758",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6ace36fdbd81579500708f6c6098ccf2e844407c",
          "message": "Merge pull request #320 from benjamin-awd/feat/python-314-support\n\nfeat: add Python 3.14 support",
          "timestamp": "2026-09-05T23:08:12+08:00",
          "tree_id": "e9bec003ad167e76980145d1ce25c832f024dc8a",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6ace36fdbd81579500708f6c6098ccf2e844407c"
        },
        "date": 1788620995453,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.9286915087799998,
            "range": "± 0.017352030910176796",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.379614586820001,
            "range": "± 0.02395682994493495",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1d315bd8eecca1791fa08029a9d6888444ed7981",
          "message": "Merge pull request #322 from benjamin-awd/execute/appendix-cleanups\n\nfix(statements): initialise carried date, drop dead and unreachable code",
          "timestamp": "2026-09-05T23:17:27+08:00",
          "tree_id": "37f0386efa2a06688b5dc2af9a15a8fe92dd8e23",
          "url": "https://github.com/benjamin-awd/monopoly/commit/1d315bd8eecca1791fa08029a9d6888444ed7981"
        },
        "date": 1788621556332,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.5846481374800001,
            "range": "± 0.012927163605783552",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.54090591098,
            "range": "± 0.1526317917398248",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c231a7685d0b3b8dded52ac16f8bd87b3b8d0c3f",
          "message": "Merge pull request #324 from benjamin-awd/feat/gemini-transaction-kind\n\nfeat(gemini): set TransactionKind on the vision path",
          "timestamp": "2026-09-05T23:29:37+08:00",
          "tree_id": "e046eed8d3d3be1ed0284bb40d1d3a81c83c6260",
          "url": "https://github.com/benjamin-awd/monopoly/commit/c231a7685d0b3b8dded52ac16f8bd87b3b8d0c3f"
        },
        "date": 1788622272089,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8564774694199999,
            "range": "± 0.0071227063810784755",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.9796108027800003,
            "range": "± 0.04952118975840343",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ade1b799ea010a583ad2b96fa0a76234eaef7265",
          "message": "Merge pull request #325 from benjamin-awd/worktree-json-follow-up\n\nfeat(json): populate account last-4 and period_start (#308)",
          "timestamp": "2026-09-05T23:39:43+08:00",
          "tree_id": "360a1e3da95c4ed3d57835509144d09f1da644ac",
          "url": "https://github.com/benjamin-awd/monopoly/commit/ade1b799ea010a583ad2b96fa0a76234eaef7265"
        },
        "date": 1788622882927,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6394973135,
            "range": "± 0.012798616229890177",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.8790344158800005,
            "range": "± 0.019591427504665436",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f2a1ea9a052b455a35e12c2a35b5ba4e264bfe89",
          "message": "Merge pull request #321 from benjamin-awd/release-please--branches--main--components--monopoly-core\n\nchore(main): release 0.23.1",
          "timestamp": "2026-09-05T23:40:23+08:00",
          "tree_id": "b8de8f6f199e8397770ce9aecbcf0bcfe89b2faf",
          "url": "https://github.com/benjamin-awd/monopoly/commit/f2a1ea9a052b455a35e12c2a35b5ba4e264bfe89"
        },
        "date": 1788622991025,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8854635116800003,
            "range": "± 0.006336192896192328",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.15373913018,
            "range": "± 0.03691496234736435",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "f2a1ea9a052b455a35e12c2a35b5ba4e264bfe89",
          "message": "Merge pull request #321 from benjamin-awd/release-please--branches--main--components--monopoly-core\n\nchore(main): release 0.23.1",
          "timestamp": "2026-09-05T15:40:23Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/f2a1ea9a052b455a35e12c2a35b5ba4e264bfe89"
        },
        "date": 1788781202035,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8903222626400001,
            "range": "± 0.0070781007894505235",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.1480381692199995,
            "range": "± 0.04432848004944261",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "f2a1ea9a052b455a35e12c2a35b5ba4e264bfe89",
          "message": "Merge pull request #321 from benjamin-awd/release-please--branches--main--components--monopoly-core\n\nchore(main): release 0.23.1",
          "timestamp": "2026-09-05T15:40:23Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/f2a1ea9a052b455a35e12c2a35b5ba4e264bfe89"
        },
        "date": 1789386836750,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8523738199800001,
            "range": "± 0.0273385248140858",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.63416065412,
            "range": "± 0.06806481451988954",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ef028c5ee45c93d129b7df5ac257b2d605766236",
          "message": "Merge pull request #326 from benjamin-awd/consolidate-bank-fixtures\n\ntest(fixtures): consolidate text fixtures into tests/integration/banks",
          "timestamp": "2026-09-15T13:34:45+08:00",
          "tree_id": "8a72b1effa0d4a9f4f5f9a86c8b79162642fe70c",
          "url": "https://github.com/benjamin-awd/monopoly/commit/ef028c5ee45c93d129b7df5ac257b2d605766236"
        },
        "date": 1789450585512,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8926580228000001,
            "range": "± 0.006998377128520293",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.20219519252,
            "range": "± 0.02593291772202542",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6a1055035c1c6ec7c0ed54727d114277ebe16bcc",
          "message": "Merge pull request #327 from benjamin-awd/dependabot/uv/anyio-4.14.2\n\nbuild(deps): bump anyio from 4.14.0 to 4.14.2",
          "timestamp": "2026-09-19T15:03:43+08:00",
          "tree_id": "83874603180262e53264986ffbaf2655c8015c54",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6a1055035c1c6ec7c0ed54727d114277ebe16bcc"
        },
        "date": 1789801530286,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8879059851800001,
            "range": "± 0.006336759764709467",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.150601207459999,
            "range": "± 0.06261799648000939",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "6a1055035c1c6ec7c0ed54727d114277ebe16bcc",
          "message": "Merge pull request #327 from benjamin-awd/dependabot/uv/anyio-4.14.2\n\nbuild(deps): bump anyio from 4.14.0 to 4.14.2",
          "timestamp": "2026-09-19T07:03:43Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6a1055035c1c6ec7c0ed54727d114277ebe16bcc"
        },
        "date": 1789992300055,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.98181475984,
            "range": "± 0.008990527949983354",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.48928326568,
            "range": "± 0.04421252058195372",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1aafbd91290f41f60d85559fe51bca268e099957",
          "message": "Merge pull request #328 from benjamin-awd/simplify-architecture\n\nrefactor: simplify statement dispatch and transaction construction",
          "timestamp": "2026-09-24T18:16:58+08:00",
          "tree_id": "ca2339862a67a52892648810f999219ea5f5f573",
          "url": "https://github.com/benjamin-awd/monopoly/commit/1aafbd91290f41f60d85559fe51bca268e099957"
        },
        "date": 1790245120013,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.66770265884,
            "range": "± 0.0067187975746202935",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.04316222086,
            "range": "± 0.08499355261051637",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "121a983c499114615fa2b381f3abbd517c6ac11e",
          "message": "Merge pull request #329 from benjamin-awd/timeless-comments\n\ndocs: describe current behaviour in two comments",
          "timestamp": "2026-09-24T18:59:10+08:00",
          "tree_id": "525aeebc184df8c77d218f677f13c5c164ee0215",
          "url": "https://github.com/benjamin-awd/monopoly/commit/121a983c499114615fa2b381f3abbd517c6ac11e"
        },
        "date": 1790247671147,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.5390965136400001,
            "range": "± 0.008671384353287263",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.37604019328,
            "range": "± 0.05638539523379741",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "277eef788af5947242d9dca516caa7b91ac6543c",
          "message": "chore(release): list refactor commits in the changelog\n\nrelease-please hides refactor commits by default, so refactor-only work\n(such as #328) shipped without a changelog entry. Configure\nchangelog-sections to show them under \"Code Refactoring\". The other\nsections keep their current visibility.",
          "timestamp": "2026-09-24T19:06:28+08:00",
          "tree_id": "c38a02a0ead50fc50410bf6c23746a45efc2f435",
          "url": "https://github.com/benjamin-awd/monopoly/commit/277eef788af5947242d9dca516caa7b91ac6543c"
        },
        "date": 1790248102420,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.92786404014,
            "range": "± 0.017090271247859855",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.19432652678,
            "range": "± 0.05359514588814953",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "277eef788af5947242d9dca516caa7b91ac6543c",
          "message": "chore(release): list refactor commits in the changelog\n\nrelease-please hides refactor commits by default, so refactor-only work\n(such as #328) shipped without a changelog entry. Configure\nchangelog-sections to show them under \"Code Refactoring\". The other\nsections keep their current visibility.",
          "timestamp": "2026-09-24T11:05:24Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/277eef788af5947242d9dca516caa7b91ac6543c"
        },
        "date": 1790600407150,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.9005181271200001,
            "range": "± 0.00794611431110255",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.2301690637,
            "range": "± 0.07405860156158652",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "03fa9149cecfe746a6aac25f7cf437020f358828",
          "message": "fix(scotiabank): accept unpadded days in personal debit dates",
          "timestamp": "2026-10-04T11:43:32+08:00",
          "tree_id": "48cfc2ff3cfcf08d90d867d3b588d98cc4e8ba29",
          "url": "https://github.com/benjamin-awd/monopoly/commit/03fa9149cecfe746a6aac25f7cf437020f358828"
        },
        "date": 1791085522607,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.88553962396,
            "range": "± 0.007833954426235915",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.08538114592,
            "range": "± 0.03859549837331889",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "41898282+github-actions[bot]@users.noreply.github.com",
            "name": "github-actions[bot]",
            "username": "github-actions[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c54229f100f8fa8343f4cd3940b51db6857bfbb6",
          "message": "chore(main): release 0.23.2 (#335)",
          "timestamp": "2026-10-04T12:02:04+08:00",
          "tree_id": "8a87cc0e9a36cc448b2fe96a744c0d337cb81b1a",
          "url": "https://github.com/benjamin-awd/monopoly/commit/c54229f100f8fa8343f4cd3940b51db6857bfbb6"
        },
        "date": 1791086635009,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.78358337178,
            "range": "± 0.010121569933561402",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.4759617675200003,
            "range": "± 0.021002944546301465",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "d2d7fbddd65132762b4d72b1e6ba7d5138e3e1ae",
          "message": "chore: remove unused folder",
          "timestamp": "2026-10-04T12:58:04+08:00",
          "tree_id": "76ccd512785a5c38eda2f2eca139c1810f3cf5fb",
          "url": "https://github.com/benjamin-awd/monopoly/commit/d2d7fbddd65132762b4d72b1e6ba7d5138e3e1ae"
        },
        "date": 1791090002731,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8882828623,
            "range": "± 0.005038669813185177",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.07831519044,
            "range": "± 0.06566180350551852",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "d2d7fbddd65132762b4d72b1e6ba7d5138e3e1ae",
          "message": "chore: remove unused folder",
          "timestamp": "2026-10-04T04:58:04Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/d2d7fbddd65132762b4d72b1e6ba7d5138e3e1ae"
        },
        "date": 1791207710068,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.91361099134,
            "range": "± 0.008511122912166809",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.17422713982,
            "range": "± 0.050516417856744184",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e4cd3791364da3203d1680849a9de6a8cad472ee",
          "message": "build(deps): bump urllib3 from 2.7.0 to 2.8.0 (#336)\n\nBumps [urllib3](https://github.com/urllib3/urllib3) from 2.7.0 to 2.8.0.\n- [Release notes](https://github.com/urllib3/urllib3/releases)\n- [Changelog](https://github.com/urllib3/urllib3/blob/main/CHANGES.rst)\n- [Commits](https://github.com/urllib3/urllib3/compare/2.7.0...2.8.0)\n\n---\nupdated-dependencies:\n- dependency-name: urllib3\n  dependency-version: 2.8.0\n  dependency-type: indirect\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-05T22:59:39+08:00",
          "tree_id": "c1794a1c6abd30e6eb6298bb933a02255e8d637d",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e4cd3791364da3203d1680849a9de6a8cad472ee"
        },
        "date": 1791212552209,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6676780911,
            "range": "± 0.005964645770727854",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.00080148424,
            "range": "± 0.021907836495579227",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "dependabot[bot]",
            "username": "dependabot[bot]",
            "email": "49699333+dependabot[bot]@users.noreply.github.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "e4cd3791364da3203d1680849a9de6a8cad472ee",
          "message": "build(deps): bump urllib3 from 2.7.0 to 2.8.0 (#336)\n\nBumps [urllib3](https://github.com/urllib3/urllib3) from 2.7.0 to 2.8.0.\n- [Release notes](https://github.com/urllib3/urllib3/releases)\n- [Changelog](https://github.com/urllib3/urllib3/blob/main/CHANGES.rst)\n- [Commits](https://github.com/urllib3/urllib3/compare/2.7.0...2.8.0)\n\n---\nupdated-dependencies:\n- dependency-name: urllib3\n  dependency-version: 2.8.0\n  dependency-type: indirect\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-05T14:59:39Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e4cd3791364da3203d1680849a9de6a8cad472ee"
        },
        "date": 1791815465527,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.9591900879,
            "range": "± 0.018174604350368613",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.35041699362,
            "range": "± 0.0623571903395672",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "dependabot[bot]",
            "username": "dependabot[bot]",
            "email": "49699333+dependabot[bot]@users.noreply.github.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "e4cd3791364da3203d1680849a9de6a8cad472ee",
          "message": "build(deps): bump urllib3 from 2.7.0 to 2.8.0 (#336)\n\nBumps [urllib3](https://github.com/urllib3/urllib3) from 2.7.0 to 2.8.0.\n- [Release notes](https://github.com/urllib3/urllib3/releases)\n- [Changelog](https://github.com/urllib3/urllib3/blob/main/CHANGES.rst)\n- [Commits](https://github.com/urllib3/urllib3/compare/2.7.0...2.8.0)\n\n---\nupdated-dependencies:\n- dependency-name: urllib3\n  dependency-version: 2.8.0\n  dependency-type: indirect\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-05T14:59:39Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e4cd3791364da3203d1680849a9de6a8cad472ee"
        },
        "date": 1792412007010,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.8927560783399999,
            "range": "± 0.041878638789136544",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.9856854335200005,
            "range": "± 0.02820673272714595",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5b4f5db59ecea09e23e770476ffd9e0837ce2712",
          "message": "build(deps): bump certifi to 2026.10.19 and drop unused pdm.lock (#337)\n\npdm.lock has been unused since the switch to uv (June 2025); pdm-backend\nremains only as the build backend.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-21T17:33:44+08:00",
          "tree_id": "3f57d1daef5d98171e5b97c27acbd46e57a76c23",
          "url": "https://github.com/benjamin-awd/monopoly/commit/5b4f5db59ecea09e23e770476ffd9e0837ce2712"
        },
        "date": 1792575322895,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.7797771394,
            "range": "± 0.004384114922696835",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 3.4996078804199997,
            "range": "± 0.021777343908501584",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "8149dd5293df324a111a60cbaff209e9588338b1",
          "message": "chore: use python@3.13 in Brewfile to match .python-version\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-22T17:00:11+08:00",
          "tree_id": "e7d2160b0e5541d9f18a06731971003fc8848880",
          "url": "https://github.com/benjamin-awd/monopoly/commit/8149dd5293df324a111a60cbaff209e9588338b1"
        },
        "date": 1792659837266,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.90557295874,
            "range": "± 0.0626608933029336",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 4.06402486308,
            "range": "± 0.02525793263890222",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dadc569b35b1dc617a4df3a1277a5da9e72410d3",
          "message": "chore: pin Python 3.13 for local development (#343)\n\n* chore: pin Python 3.13 for local development\n\nPython 3.14 has no prebuilt wheel for the locked regex==2024.11.6, so uv\nfalls back to compiling it from source and fails without a C compiler.\nStop ignoring .python-version so the pin is shared.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore: drop python from Brewfile; uv provisions it via .python-version\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* build: use uv-managed Python so pdftotext builds with the system toolchain\n\nHomebrew's Python hardcodes CC=gcc-N in sysconfig, so pdftotext was built\nwith brew's gcc and a RUNPATH to its older libstdc++, which failed to load\nagainst the system libpoppler (GLIBCXX_3.4.32 not found). gcc@11 in the\nBrewfile only existed to satisfy that.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* build: install system deps with apt on Linux, brew elsewhere\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs: update setup instructions for uv-managed Python and apt on Linux\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-22T17:16:01+08:00",
          "tree_id": "3851d065d6c0284880b8771cb7f4053f3529eda8",
          "url": "https://github.com/benjamin-awd/monopoly/commit/dadc569b35b1dc617a4df3a1277a5da9e72410d3"
        },
        "date": 1792660658918,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.69623174204,
            "range": "± 0.005520986170661477",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.8923397690200003,
            "range": "± 0.03212744091539736",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "33e7878b78963bb6197d3b16db55058193daa7a6",
          "message": "build(deps): bump pdftotext to 4.0.0 and drop pkg-config (#344)\n\n* chore: pin Python 3.13 for local development\n\nPython 3.14 has no prebuilt wheel for the locked regex==2024.11.6, so uv\nfalls back to compiling it from source and fails without a C compiler.\nStop ignoring .python-version so the pin is shared.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore: drop python from Brewfile; uv provisions it via .python-version\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* build: use uv-managed Python so pdftotext builds with the system toolchain\n\nHomebrew's Python hardcodes CC=gcc-N in sysconfig, so pdftotext was built\nwith brew's gcc and a RUNPATH to its older libstdc++, which failed to load\nagainst the system libpoppler (GLIBCXX_3.4.32 not found). gcc@11 in the\nBrewfile only existed to satisfy that.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* build: install system deps with apt on Linux, brew elsewhere\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs: update setup instructions for uv-managed Python and apt on Linux\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* build(deps): bump pdftotext to 4.0.0 and drop pkg-config\n\npdftotext 4.0.0 moved to pyproject.toml and no longer needs pkg-config at\nbuild time (it links -lpoppler-cpp directly). Extraction with physical=True\nis byte-identical to 3.0.0 across 89 real statements.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore: drop redundant python-preference comment from pyproject\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-22T17:19:24+08:00",
          "tree_id": "7e2a62ccd3d2e347e1d28e8e5eafadd47b273aa2",
          "url": "https://github.com/benjamin-awd/monopoly/commit/33e7878b78963bb6197d3b16db55058193daa7a6"
        },
        "date": 1792661058941,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.48487047606000006,
            "range": "± 0.005540812694006881",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.04422461634,
            "range": "± 0.06926065112813205",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "82356519+bsaurusrex@users.noreply.github.com",
            "name": "Brian Taylor",
            "username": "bsaurusrex"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e2de73bd432b1e73527a4ccfeab8e775a45dc8fd",
          "message": "fix(dbs): read DBS/POSB consolidated statements rendered by StreamServe (pre-2021) (#342)\n\n* fix(dbs): detect statements rendered by StreamServe (pre-2021)\n\nDBS credit card statements issued before mid-2021 carry creator \"DBS\" and a\nStreamServe producer instead of Quadient, so they fell through to the generic\nparser: rows lost their card number and some statements failed with\n\"Could not find any transactions\". The existing DBS credit config parses them\nunchanged once they're detected.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* feat: stamp each transaction with its own card on consolidated statements\n\nA consolidated statement (DBS prints one per customer) has one section per card,\neach opened by its own \"CARD NO.:\" header and with its own previous balance.\nThe account was located once per statement, so every row, and every previous\nbalance, carried the first card's number.\n\nAdd an opt-in StatementConfig.account_per_section: each transaction (and each\nprevious-balance row) takes the account of the nearest account_pattern match\nabove it. Enabled for the DBS credit config. Off by default, so other banks'\noutput is unchanged; Statement.account still returns the first account.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(dbs): skip balance-only lines and read the account on consolidated statements\n\nThe last line of an account's transactions on a DBS/POSB consolidated statement\ncarries a date and the account's balance, with nothing withdrawn or deposited.\nOn pages where the table sits far enough right, it fell inside\ntransaction_bound and was read as a deposit of the balance, so the safety check\nfailed. Require a description, which that line never has.\n\nAlso read the account number from the account summary row, so transactions\ncarry the account's last 4 digits.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(dbs): read DBS/POSB consolidated statements rendered by StreamServe (pre-2021)\n\nDBS/POSB consolidated (deposit) statements issued before mid-2021 have an empty\ncreator and a StreamServe producer, so they weren't detected as DBS. Under the\ngeneric parser, their debit card summary (\"DATE DESCRIPTION ... AMOUNT\") made\nthem look like credit statements, and the safety check failed.\n\n- New identifier group: \"DBS Bank Ltd\" and \"CONSOLIDATED STATEMENT\" in the text,\n  StreamServe producer.\n- New `consolidated_legacy` config, tried first: its \"Date Description\n  Withdrawal Deposit Balance\" header (no \"(-)\"/\"(+)\") occurs in no other DBS\n  layout. \"03 Jun\" dates, title-case months only (the card summary that follows\n  the accounts uses capitals and repeats spending already listed), the account\n  from each \"Account No.\" header (account_per_section), \"As at\" statement date.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* feat: resolve each transaction's account by section for every bank\n\nEvery account_pattern match now opens a section, and a transaction takes the\naccount of the nearest header above it. This replaces the opt-in\naccount_per_section flag: consolidated statements from several banks (OCBC,\nBank of America, DBS) need it, and Standard Chartered's rows were tagged with\nthe number from its summary table instead of the card above them.\n\nThe lookup moves into AccountResolver, which also fixes the _iter_matches\nreturn type that mypy flagged. The Standard Chartered fixture is regenerated:\nits rows now take the section's card, which also changes their ids.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix: give each previous balance the account of its own line\n\nA previous-balance row found its account by searching the statement for a line\nwith the same text, so identical balance lines in two sections both took the\nfirst section's account. get_prev_month_balances now returns each match with its\npage and line (PrevBalanceMatch), and the account is resolved from that position.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(dbs): read the consolidated account from each section header\n\nThe account came from the account summary row, which is printed before every\nsection, so with section-based resolution every row would take the last summary\naccount. Some statements also print a truncated number there, leaving the\naccount empty. Each account's table opens with \"Account No. 123-456789-0\" on\nevery page, so that line is used instead.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* refactor(dbs): reuse the shared title-case date pattern for legacy consolidated rows\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* refactor(dbs): share the consolidated account and non-empty description patterns\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* refactor: build account headers once and bisect them by position\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* refactor: split the account header match into two readable steps\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* refactor: name the account header tuple\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* docs(ocbc): describe account_pattern as a per-card section header\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* refactor: drop the unused statement-level account\n\nTransactions and previous balances already read their account from\nAccountResolver.at, so BaseStatement.account and its account_at wrapper\nhad no callers outside tests.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>\nCo-authored-by: Benjamin Dornel <benjamindornel@gmail.com>",
          "timestamp": "2026-10-22T20:56:56+08:00",
          "tree_id": "cf03412cff84a2785b5e7ae5c0264df9c89075c3",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e2de73bd432b1e73527a4ccfeab8e775a45dc8fd"
        },
        "date": 1792673905509,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.33825670976,
            "range": "± 0.0037912497490475397",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.39749833642,
            "range": "± 0.02939506773156323",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "41898282+github-actions[bot]@users.noreply.github.com",
            "name": "github-actions[bot]",
            "username": "github-actions[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "efa7a53511f04b0ee3e673eb858a59bdfc6eefa9",
          "message": "chore(main): release 0.23.3 (#346)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-22T20:59:52+08:00",
          "tree_id": "c1d859cb4f2c00968ff355f8cdc4283c314d06bc",
          "url": "https://github.com/benjamin-awd/monopoly/commit/efa7a53511f04b0ee3e673eb858a59bdfc6eefa9"
        },
        "date": 1792674055698,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.44258327572,
            "range": "± 0.02925926876503627",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.61077481548,
            "range": "± 0.030662967228030132",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "82356519+bsaurusrex@users.noreply.github.com",
            "name": "Brian Taylor",
            "username": "bsaurusrex"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6c2900b64b537b667147c4f70c263fb940b080f1",
          "message": "feat(amex): read American Express cards issued in the United States (#349)\n\n* feat(amex): read American Express cards issued in the United States\n\nAdds an Amex.us config beside the Singapore Platinum one. US statements are told apart by\ntheir metadata (title \"CSF.CRS.US....\", creator \"FIS Global Corp.\") plus americanexpress.com,\nand their config by the \"Account Ending 4-12345\" line every page header carries.\n\nRows are \"MM/DD/YY[*] DESCRIPTION ... [-]$AMOUNT\" in USD, the account is the last 4 of\n\"Account Ending\", and the payment summary comes from the first page's New Balance, Minimum\nPayment Due and Payment Due Date lines.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* docs(readme): name the Singapore Amex card the existing config reads\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-23T18:18:32+08:00",
          "tree_id": "99bcd374cd5f5e4ac706d1d76734bd77f1effb73",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6c2900b64b537b667147c4f70c263fb940b080f1"
        },
        "date": 1792750785612,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.5076449782199999,
            "range": "± 0.019873189039537074",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.9907939039000002,
            "range": "± 0.049776041205509665",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "82356519+bsaurusrex@users.noreply.github.com",
            "name": "Brian Taylor",
            "username": "bsaurusrex"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "99b6bb52e0ce49ccb8921303612c909a3ba4d2b4",
          "message": "feat(capital-one): add Capital One 360 (US) bank statements (#348)\n\nA new CapitalOneUS bank (capital_one_us) for Capital One 360 statements, which list every 360\naccount in one PDF, each in its own section. Identified by the PDF metadata (author\ncapitalone.com, title \"Bank Statement\"); the existing CapitalOneCanada config is unchanged.\n\nRows carry their own account's last 4 from each section's \"360 Checking - <number>\" header,\nsigned \"+ $\" / \"- $\" amounts set the direction, and the period comes from \"Mar 1 - Mar 31, 2026\".\nThe statement prints no totals, only opening and closing balances, so safety_check is off.\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-23T18:19:05+08:00",
          "tree_id": "85fe82496ec800f934db993f0486e82e6b58c0f9",
          "url": "https://github.com/benjamin-awd/monopoly/commit/99b6bb52e0ce49ccb8921303612c909a3ba4d2b4"
        },
        "date": 1792750868509,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6552770829999999,
            "range": "± 0.05215398346717669",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.5609120615000003,
            "range": "± 0.045697083002076554",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "82356519+bsaurusrex@users.noreply.github.com",
            "name": "Brian Taylor",
            "username": "bsaurusrex"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b6c6b27244b8a557d030d11b7efaaf4cd08bae2a",
          "message": "fix(chase): read masked card numbers and the payment summary (#347)\n\nChase now prints the card number masked (\"Account Number: XXXX XXXX XXXX 1234\"), which the\naccount pattern (four groups of digits) missed, so every row came back without an account.\nThe pattern now accepts X in the masked groups, as Bank of America's does.\n\nAlso adds a PaymentSummaryConfig from the payment coupon's \"Payment Due Date:\", \"New Balance:\"\nand \"Minimum Payment Due:\" lines, and the first Chase text fixture.\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-23T18:20:37+08:00",
          "tree_id": "6cab75b58e7eb291dcf30c1b14d6195d44396e35",
          "url": "https://github.com/benjamin-awd/monopoly/commit/b6c6b27244b8a557d030d11b7efaaf4cd08bae2a"
        },
        "date": 1792750932621,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.3820339014000001,
            "range": "± 0.016270508247314366",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.48071181804,
            "range": "± 0.018405630100758456",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "41898282+github-actions[bot]@users.noreply.github.com",
            "name": "github-actions[bot]",
            "username": "github-actions[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7b5c7fd208ae3783cf53aeae45d17955c81d4781",
          "message": "chore(main): release 0.23.4 (#350)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-23T18:47:31+08:00",
          "tree_id": "7103168ae6143d95b0e5ca185db7d47c921d8724",
          "url": "https://github.com/benjamin-awd/monopoly/commit/7b5c7fd208ae3783cf53aeae45d17955c81d4781"
        },
        "date": 1792752541861,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6732289077000001,
            "range": "± 0.007180260269637185",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.87413601098,
            "range": "± 0.022178775387202785",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "github-actions[bot]",
            "username": "github-actions[bot]",
            "email": "41898282+github-actions[bot]@users.noreply.github.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "7b5c7fd208ae3783cf53aeae45d17955c81d4781",
          "message": "chore(main): release 0.23.4 (#350)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-23T10:47:31Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/7b5c7fd208ae3783cf53aeae45d17955c81d4781"
        },
        "date": 1793018857384,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.5933629207400001,
            "range": "± 0.00968725515736853",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.5033333872,
            "range": "± 0.02767598746792936",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f843c90c66030d1c4b08525583ec628bbbdb9d96",
          "message": "build(deps-dev): bump black from 26.3.1 to 26.10.1 (#351)\n\nBumps [black](https://github.com/psf/black) from 26.3.1 to 26.10.1.\n- [Release notes](https://github.com/psf/black/releases)\n- [Changelog](https://github.com/psf/black/blob/main/CHANGES.md)\n- [Commits](https://github.com/psf/black/compare/26.3.1...26.10.1)\n\n---\nupdated-dependencies:\n- dependency-name: black\n  dependency-version: 26.10.1\n  dependency-type: direct:development\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-27T10:18:15+08:00",
          "tree_id": "a4b71253229601375af52afed210757a51bb666a",
          "url": "https://github.com/benjamin-awd/monopoly/commit/f843c90c66030d1c4b08525583ec628bbbdb9d96"
        },
        "date": 1793067591678,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.49230664075999997,
            "range": "± 0.020513262088539957",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.0407223385199997,
            "range": "± 0.03016022827310299",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "82356519+bsaurusrex@users.noreply.github.com",
            "name": "Brian Taylor",
            "username": "bsaurusrex"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e2764b5b0d033b474b9d640af1f671676894f65e",
          "message": "feat(dbs): read each currency section's currency on multi-currency accounts (#352)\n\n* feat(dbs): read each currency section's currency on multi-currency accounts\n\nA DBS/POSB multi-currency account (e.g. eMulti-Currency Autosave) prints one\nsection per currency in its consolidated statement, each headed\n\"CURRENCY: UNITED STATES DOLLAR\". Every row was stamped with the config's\ncurrency (SGD), so a USD section's rows came out as SGD.\n\nStatementConfig gains an optional currency_pattern (a named `currency` group:\nan ISO code or a currency name). Like account_pattern, each match opens a\nsection and a transaction takes the nearest header above it, else the config's\ncurrency. Dbs.consolidated sets it.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(dbs): don't carry a currency into a section with an unknown name\n\nA \"CURRENCY:\" header whose name isn't in CURRENCY_NAMES opened no section, so\nits rows took the previous section's currency (e.g. ringgit rows labelled\nUSD). It now opens a section with no currency and logs a warning naming it.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* docs(dbs): note why the renminbi maps to CNH, not ISO 4217's CNY\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* docs(dbs): shorten the CurrencyResolver docstring\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* docs(dbs): shorten the CNH comment\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>\nCo-authored-by: Benjamin Dornel <benjamindornel@gmail.com>",
          "timestamp": "2026-10-27T21:53:11+08:00",
          "tree_id": "48b79c1ffe7b7fd2ea8729c49f577d4e20ab5318",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e2764b5b0d033b474b9d640af1f671676894f65e"
        },
        "date": 1793109820234,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.7035742797800001,
            "range": "± 0.027579589447960514",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.8875609264200004,
            "range": "± 0.04673311106108757",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "41898282+github-actions[bot]@users.noreply.github.com",
            "name": "github-actions[bot]",
            "username": "github-actions[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "789ab284ccd4caa754f6b814427a70981061012a",
          "message": "chore(main): release 0.23.5 (#353)\n\nCo-authored-by: github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-27T21:54:13+08:00",
          "tree_id": "eba3ff8aa0ac6cef9ea08b56c739ddba5fea7443",
          "url": "https://github.com/benjamin-awd/monopoly/commit/789ab284ccd4caa754f6b814427a70981061012a"
        },
        "date": 1793109903178,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.47297321293999994,
            "range": "± 0.001005850417878145",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.9907620989,
            "range": "± 0.025609312235130292",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "82356519+bsaurusrex@users.noreply.github.com",
            "name": "bsaurusrex",
            "username": "bsaurusrex"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "502f0afdd1e30dba96b7365bff3b0fe322a8797a",
          "message": "fix(chase): reconcile statements with fees or interest\n\n- Count the Previous Balance (-$ when it was a credit) with the rows. Their sum\n  is then the printed New Balance, which every statement has; the purchases\n  alone aren't a printed figure once a statement has fees or interest, so those\n  failed the safety check although every row was read.\n- The fixture gains an annual fee, so its purchases total is no longer printed.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-31T12:12:33+08:00",
          "tree_id": "e2226ce1a243c621e4b79552b97165cc81fd9c42",
          "url": "https://github.com/benjamin-awd/monopoly/commit/502f0afdd1e30dba96b7365bff3b0fe322a8797a"
        },
        "date": 1793420014225,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.38079945976000007,
            "range": "± 0.02789385784144261",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.49814971516,
            "range": "± 0.021295880667046515",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "564b762ef9cf6a5764e89a269aaec307460f8431",
          "message": "refactor(credit): return early for a statement with no transactions\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-31T15:20:12+08:00",
          "tree_id": "5ecda03a5d548e3a5a004742780e2e7e0d843e1f",
          "url": "https://github.com/benjamin-awd/monopoly/commit/564b762ef9cf6a5764e89a269aaec307460f8431"
        },
        "date": 1793431307396,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6996365478200001,
            "range": "± 0.010325628329553329",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.8259791655599997,
            "range": "± 0.02501105008098855",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "2bc6ec93722d8f782b92418d956a66ae07f721a7",
          "message": "refactor(statements): accept any currency prefix in TRAILING_AMOUNT\n\nAn unlisted prefix such as \"- S$100.00\" matched only \"$100.00\", which\nlost the sign and left the rest on the wrapped line.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-31T15:29:31+08:00",
          "tree_id": "66a62af795bdb400db82a8e6d91d104ddff28b64",
          "url": "https://github.com/benjamin-awd/monopoly/commit/2bc6ec93722d8f782b92418d956a66ae07f721a7"
        },
        "date": 1793431853549,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6549771427800001,
            "range": "± 0.005041584705899357",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.79263578336,
            "range": "± 0.046417352233762206",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "24160b8c97a9d57498aca0a1f5423df13e79832f",
          "message": "ci: check comment style\n\nNothing ran the \"#:\" pre-commit hook: CI doesn't use pre-commit and it\nisn't installed by the project setup. Run the hook in CI, and widen it\nto any whole-line comment that doesn't start with \"# \".\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-31T15:34:48+08:00",
          "tree_id": "ba9022f4c0dfae0c624477e420271d63f5a4c965",
          "url": "https://github.com/benjamin-awd/monopoly/commit/24160b8c97a9d57498aca0a1f5423df13e79832f"
        },
        "date": 1793432187111,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.49914121832000014,
            "range": "± 0.010070280334233607",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.02362511364,
            "range": "± 0.03215987420343214",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "56353330+plwg@users.noreply.github.com",
            "name": "plwg",
            "username": "plwg"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "fa6e10f2e4f03f576b530b2992904035222bac67",
          "message": "fix(trust): accept a single-digit day in the statement date\n\nThe statement-date regex required a two-digit day, so a cycle ending on\ne.g. \"9 Oct 2026\" raised MissingStatementDateError.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-01T20:31:33+08:00",
          "tree_id": "3176bb0376efc7b87c2b5551ee0d0a2af7dfe229",
          "url": "https://github.com/benjamin-awd/monopoly/commit/fa6e10f2e4f03f576b530b2992904035222bac67"
        },
        "date": 1793536377492,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.67342672604,
            "range": "± 0.014239485150193206",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.84891922958,
            "range": "± 0.025179139757097468",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "41898282+github-actions[bot]@users.noreply.github.com",
            "name": "github-actions[bot]",
            "username": "github-actions[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "108615bedae0b0555f2af7f7c1d22d6b8a6242d6",
          "message": "chore(main): release 0.23.6",
          "timestamp": "2026-11-02T10:33:15+08:00",
          "tree_id": "75af59428bf2e4bbec0fb4b3476ec74291054dcd",
          "url": "https://github.com/benjamin-awd/monopoly/commit/108615bedae0b0555f2af7f7c1d22d6b8a6242d6"
        },
        "date": 1793586885704,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6955787360400001,
            "range": "± 0.007190833665904518",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.8752251378600002,
            "range": "± 0.061483219369115834",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "4e8675d20a98a3b3872899e6137f05f1459ee2d1",
          "message": "ci(release): open release PRs with a GitHub App token\n\nA release PR opened with GITHUB_TOKEN holds its CI runs for approval, and\nmerging it without approval marks them failed. Opening the PR as a GitHub\nApp lets CI run normally.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T15:23:35+08:00",
          "tree_id": "f0343d323ebc7d74bd65d93d81b4e8b9fbaaa46d",
          "url": "https://github.com/benjamin-awd/monopoly/commit/4e8675d20a98a3b3872899e6137f05f1459ee2d1"
        },
        "date": 1793604296237,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6340422410600001,
            "range": "± 0.007451968842050151",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.7800930999999998,
            "range": "± 0.09458158525266254",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "ed3318b1f1b2e6cc2db10855908c8d48346e3797",
          "message": "build(deps): drop pylint and flake8 in favour of ruff\n\nRuff's select = [\"ALL\"] covers pyflakes, pycodestyle and the PL rules,\nand neither tool was run by pre-commit or CI. Remove the deps, the unread\n.flake8 config, and the inert pylint disable comments.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T15:41:17+08:00",
          "tree_id": "4a65f7213396f0ef01b43ebd56dc32fff997c754",
          "url": "https://github.com/benjamin-awd/monopoly/commit/ed3318b1f1b2e6cc2db10855908c8d48346e3797"
        },
        "date": 1793605368922,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6486625891000001,
            "range": "± 0.007378903264327473",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.7508718231,
            "range": "± 0.049579272208638",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "775089b6a68283c5b420efb8fd4f14510c6a4954",
          "message": "fix(examples): pass preserve_filename to Pipeline.load\n\nThe single-statement example crashed with a TypeError: load() made\npreserve_filename keyword-only and required, but the example never\npassed it. mypy missed it because example() has no annotations, so\nenable check_untyped_defs (which makes annotation-unchecked moot).\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T15:44:32+08:00",
          "tree_id": "4985084687d7bda2e0b6c6fb248c11508c1eab58",
          "url": "https://github.com/benjamin-awd/monopoly/commit/775089b6a68283c5b420efb8fd4f14510c6a4954"
        },
        "date": 1793605561092,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6624123143800001,
            "range": "± 0.005095518245093574",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.7931275231,
            "range": "± 0.02911641573108361",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "775089b6a68283c5b420efb8fd4f14510c6a4954",
          "message": "fix(examples): pass preserve_filename to Pipeline.load\n\nThe single-statement example crashed with a TypeError: load() made\npreserve_filename keyword-only and required, but the example never\npassed it. mypy missed it because example() has no annotations, so\nenable check_untyped_defs (which makes annotation-unchecked moot).\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T07:38:35Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/775089b6a68283c5b420efb8fd4f14510c6a4954"
        },
        "date": 1793631057530,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6358315922,
            "range": "± 0.011174623027129663",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.6856045774400004,
            "range": "± 0.028197215672632184",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "775089b6a68283c5b420efb8fd4f14510c6a4954",
          "message": "fix(examples): pass preserve_filename to Pipeline.load\n\nThe single-statement example crashed with a TypeError: load() made\npreserve_filename keyword-only and required, but the example never\npassed it. mypy missed it because example() has no annotations, so\nenable check_untyped_defs (which makes annotation-unchecked moot).\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T07:38:35Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/775089b6a68283c5b420efb8fd4f14510c6a4954"
        },
        "date": 1794237375743,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.65656470008,
            "range": "± 0.006935098222706355",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.8235711044,
            "range": "± 0.02879809008392276",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "mbelmont@andrew.cmu.edu",
            "name": "Mario Belmonte",
            "username": "Qrytics"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "6d6017ab515116737d58090f717cebeb91ef6ad1",
          "message": "Forward the verbose flag to display_report as a keyword",
          "timestamp": "2026-11-10T23:50:17+08:00",
          "tree_id": "12dd8a69fe81a4b55a21376b6f73a6ee143be6ba",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6d6017ab515116737d58090f717cebeb91ef6ad1"
        },
        "date": 1794325909116,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.62375926102,
            "range": "± 0.006926291533159755",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.62307666582,
            "range": "± 0.0737547391669794",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "af7018e8a374f5c4c2f4bb951ae0dccbd6419319",
          "message": "ci(commits): enforce conventional commit messages (#371)",
          "timestamp": "2026-11-12T16:16:07+08:00",
          "tree_id": "a89017d1840558a3abf4c9e65988542d534f5e22",
          "url": "https://github.com/benjamin-awd/monopoly/commit/af7018e8a374f5c4c2f4bb951ae0dccbd6419319"
        },
        "date": 1794471457902,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.47985108734000004,
            "range": "± 0.0038632242066355235",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 2.04423706808,
            "range": "± 0.057660366581464076",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "160968744+wavebyrd@users.noreply.github.com",
            "name": "wavebyrd",
            "username": "wavebyrd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "20731e94d1407d795f6fabc830d8126242b7fb40",
          "message": "fix(generic): parse the statement date in the detected date order",
          "timestamp": "2026-11-14T09:06:29+08:00",
          "tree_id": "c070d342b9b055c69f607b925c5070f82495dcd7",
          "url": "https://github.com/benjamin-awd/monopoly/commit/20731e94d1407d795f6fabc830d8126242b7fb40"
        },
        "date": 1794618476861,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.5909217223000001,
            "range": "± 0.007050869463973235",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.9937138038000001,
            "range": "± 0.009762028163424247",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "57c6979ff6bc34a653c74424e88c1c9a23dcf333",
          "message": "Merge pull request #365 from benjamin-awd/release-please--branches--main--components--monopoly-core",
          "timestamp": "2026-11-14T11:38:07+08:00",
          "tree_id": "a5f44f4e2a1b793c0deee009eb38500017d9e730",
          "url": "https://github.com/benjamin-awd/monopoly/commit/57c6979ff6bc34a653c74424e88c1c9a23dcf333"
        },
        "date": 1794627554982,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.47705753158,
            "range": "± 0.0019600363516116145",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7579510910000001,
            "range": "± 0.004553728120145873",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "57c6979ff6bc34a653c74424e88c1c9a23dcf333",
          "message": "Merge pull request #365 from benjamin-awd/release-please--branches--main--components--monopoly-core",
          "timestamp": "2026-11-14T03:38:07Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/57c6979ff6bc34a653c74424e88c1c9a23dcf333"
        },
        "date": 1794840760174,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6821081038599999,
            "range": "± 0.015565104213280256",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.05036626208,
            "range": "± 0.024988296077656735",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "GitHub",
            "username": "web-flow",
            "email": "noreply@github.com"
          },
          "id": "57c6979ff6bc34a653c74424e88c1c9a23dcf333",
          "message": "Merge pull request #365 from benjamin-awd/release-please--branches--main--components--monopoly-core",
          "timestamp": "2026-11-14T03:38:07Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/57c6979ff6bc34a653c74424e88c1c9a23dcf333"
        },
        "date": 1795454884839,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.47047064819999995,
            "range": "± 0.1255813060987461",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.6061399777400001,
            "range": "± 0.011996225784495062",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "160968744+wavebyrd@users.noreply.github.com",
            "name": "wavebyrd",
            "username": "wavebyrd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "6f7e688125a556cc191b221e42568644e47a3740",
          "message": "fix(generic): skip lines with more than two dates when ordering date columns",
          "timestamp": "2026-11-25T00:25:08+08:00",
          "tree_id": "fc8ea7023523f0f1d7cb1f30b9ff913e8cb38148",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6f7e688125a556cc191b221e42568644e47a3740"
        },
        "date": 1795537590191,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.50287344618,
            "range": "± 0.0049074418848802275",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7890478443800001,
            "range": "± 0.036144544872753225",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "160968744+wavebyrd@users.noreply.github.com",
            "name": "wavebyrd",
            "username": "wavebyrd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "5b99b16e8906c27c4fa9844567ecfb3f2ea048c6",
          "message": "fix(generic): find a previous balance near the top of the page",
          "timestamp": "2026-11-27T23:23:38+08:00",
          "tree_id": "a7d04d8869cfaf6641b2d08c1f94c30b091be354",
          "url": "https://github.com/benjamin-awd/monopoly/commit/5b99b16e8906c27c4fa9844567ecfb3f2ea048c6"
        },
        "date": 1795793105763,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.61825880768,
            "range": "± 0.00453441816830517",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.9979849922999999,
            "range": "± 0.07328096928320575",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "95c38d02982cc212c43655c0edc49af793fd6845",
          "message": "chore(main): release 0.23.8",
          "timestamp": "2026-11-28T22:03:07+08:00",
          "tree_id": "357508f57fa7e19e851975252fdbe5d768d503e3",
          "url": "https://github.com/benjamin-awd/monopoly/commit/95c38d02982cc212c43655c0edc49af793fd6845"
        },
        "date": 1795874643847,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.42079970866,
            "range": "± 0.0015655326718317622",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.6597144453200001,
            "range": "± 0.02163730271577373",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]",
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "95c38d02982cc212c43655c0edc49af793fd6845",
          "message": "chore(main): release 0.23.8",
          "timestamp": "2026-11-27T15:24:10Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/95c38d02982cc212c43655c0edc49af793fd6845"
        },
        "date": 1796063150355,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.4920701363200001,
            "range": "± 0.009101804818805155",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.76542055488,
            "range": "± 0.005211423091777254",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "160968744+wavebyrd@users.noreply.github.com",
            "name": "wavebyrd",
            "username": "wavebyrd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "fb93af92fddfe54fb28caca22b6971e28cccd5f4",
          "message": "fix(statements): read subtotals printed in parentheses",
          "timestamp": "2026-12-02T22:22:59+08:00",
          "tree_id": "743a2a50c47ae176e5fd7ad41977f3b39272d2e6",
          "url": "https://github.com/benjamin-awd/monopoly/commit/fb93af92fddfe54fb28caca22b6971e28cccd5f4"
        },
        "date": 1796221448590,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.53736913148,
            "range": "± 0.11284103122498317",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.77232326458,
            "range": "± 0.0101824108506407",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "wavebyrd",
            "username": "wavebyrd",
            "email": "160968744+wavebyrd@users.noreply.github.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "fb93af92fddfe54fb28caca22b6971e28cccd5f4",
          "message": "fix(statements): read subtotals printed in parentheses",
          "timestamp": "2026-12-02T05:03:18Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/fb93af92fddfe54fb28caca22b6971e28cccd5f4"
        },
        "date": 1796669107860,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.68135646212,
            "range": "± 0.008838341774741113",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.0385138451000002,
            "range": "± 0.025193495428832362",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "160968744+wavebyrd@users.noreply.github.com",
            "name": "wavebyrd",
            "username": "wavebyrd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "e5b0e92762c106a6901450c12e53617330acbae4",
          "message": "fix(statements): place a debit statement amount by its own match position",
          "timestamp": "2026-12-13T11:11:46+08:00",
          "tree_id": "e59a3e9d7c24f642dc392d255281f8fba9cb2f52",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e5b0e92762c106a6901450c12e53617330acbae4"
        },
        "date": 1797131576770,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.65418300144,
            "range": "± 0.010039985292577956",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.0159870533,
            "range": "± 0.011061227848935075",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "4ab71b47a8d463a1c2f0d56ca7c137a017e87f30",
          "message": "chore(main): release 0.23.9",
          "timestamp": "2026-12-14T23:08:58+08:00",
          "tree_id": "842a118da7c207d2e1f7c51c31d9bd60a7b2f9a6",
          "url": "https://github.com/benjamin-awd/monopoly/commit/4ab71b47a8d463a1c2f0d56ca7c137a017e87f30"
        },
        "date": 1797261013963,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.7319420601200001,
            "range": "± 0.008111546592257246",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.0776871698600001,
            "range": "± 0.0684164735435777",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]",
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "4ab71b47a8d463a1c2f0d56ca7c137a017e87f30",
          "message": "chore(main): release 0.23.9",
          "timestamp": "2026-12-13T03:12:09Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/4ab71b47a8d463a1c2f0d56ca7c137a017e87f30"
        },
        "date": 1797295843504,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.49415727840000007,
            "range": "± 0.005918852308266433",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7609146209200001,
            "range": "± 0.005812932070107832",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "de8dee896252e1c15e501c1e9bafc8ee2d195154",
          "message": "fix(uob): read the payment summary under UOB's current labels\n\nUOB credit statements now label the payment summary \"Amount to Pay\",\n\"Minimum Payment\" and \"Due Date\" instead of \"Total Amount Due\",\n\"Minimum Payment Due\" and \"Payment Due Date\". The patterns only knew the\nolder labels, so every current statement came back with an empty summary.\n\nAccept both. On a statement covering several cards the summary block holds\nthe combined figure, which is what is payable, so that is the one read.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-16T23:24:30+08:00",
          "tree_id": "b9f32b27c8e1055b103534e8e7bb52d0a894dda7",
          "url": "https://github.com/benjamin-awd/monopoly/commit/de8dee896252e1c15e501c1e9bafc8ee2d195154"
        },
        "date": 1797434744769,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.51129406166,
            "range": "± 0.006748754623409402",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7843434717800001,
            "range": "± 0.005085360152120718",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "7854d23cfb019411c80abb78875ab45f57d7817e",
          "message": "build(deps-dev): update uv-build requirement\n\nUpdates the requirements on [uv-build](https://github.com/astral-sh/uv) to permit the latest version.\n\nUpdates `uv-build` to 0.13.10\n- [Release notes](https://github.com/astral-sh/uv/releases)\n- [Changelog](https://github.com/astral-sh/uv/blob/main/CHANGELOG.md)\n- [Commits](https://github.com/astral-sh/uv/compare/0.10.12...0.13.10)\n\n---\nupdated-dependencies:\n- dependency-name: uv-build\n  dependency-version: 0.13.10\n  dependency-type: direct:development\n  dependency-group: deps\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>",
          "timestamp": "2026-12-16T23:25:33+08:00",
          "tree_id": "d5b0d142d29528a77cbadeac4d5ae6af8f520402",
          "url": "https://github.com/benjamin-awd/monopoly/commit/7854d23cfb019411c80abb78875ab45f57d7817e"
        },
        "date": 1797434811884,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.43685836034000003,
            "range": "± 0.029850000976242005",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.5835716795400001,
            "range": "± 0.012725371205558536",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "f82ca9a2535f22e2ac32ea76a766f16239cfd5e5",
          "message": "chore(main): release 0.23.10",
          "timestamp": "2026-12-16T23:26:00+08:00",
          "tree_id": "9902f28c38b763c1c611372af85b988bdcecc931",
          "url": "https://github.com/benjamin-awd/monopoly/commit/f82ca9a2535f22e2ac32ea76a766f16239cfd5e5"
        },
        "date": 1797434894451,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6709750599600001,
            "range": "± 0.009138903500376867",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.0585404498200002,
            "range": "± 0.09463574598283979",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "67211a5004671eb72917c2dbf0d9e808a693275c",
          "message": "build(deps): bump pyasn1 from 0.6.4 to 0.6.5\n\nBumps [pyasn1](https://github.com/pyasn1/pyasn1) from 0.6.4 to 0.6.5.\n- [Release notes](https://github.com/pyasn1/pyasn1/releases)\n- [Changelog](https://github.com/pyasn1/pyasn1/blob/main/CHANGES.rst)\n- [Commits](https://github.com/pyasn1/pyasn1/compare/v0.6.4...v0.6.5)\n\n---\nupdated-dependencies:\n- dependency-name: pyasn1\n  dependency-version: 0.6.5\n  dependency-type: indirect\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>",
          "timestamp": "2026-12-16T23:43:58+08:00",
          "tree_id": "5e9bd1d152b31de986eb3d2c0feb7462d69d6ebc",
          "url": "https://github.com/benjamin-awd/monopoly/commit/67211a5004671eb72917c2dbf0d9e808a693275c"
        },
        "date": 1797435938846,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.50666116274,
            "range": "± 0.012154522247116",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.77569823772,
            "range": "± 0.010552883328247558",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "visardomi4@gmail.com",
            "name": "Visar Domi",
            "username": "VisarDomi"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "a7de58f37d06a0e00979c7209f42064530fb0467",
          "message": "fix(generic): parse a statement with a single transaction line\n\ncheck_if_multiline averaged the gaps between transaction lines. With one\ntransaction line, or all matches on one line, there is no positive gap,\nso it divided by zero and the generic parser could not read the\nstatement. With no gap there is nothing to show the statement is\nmultiline, so return False.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-18T11:43:10+08:00",
          "tree_id": "0329cb47e864bbb1127ba597d0d510a0fd9de2b8",
          "url": "https://github.com/benjamin-awd/monopoly/commit/a7de58f37d06a0e00979c7209f42064530fb0467"
        },
        "date": 1797565458337,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.49116606348,
            "range": "± 0.004978834058329648",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7681427511000001,
            "range": "± 0.006765096283042567",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "4dd51b93b6b88b5d0c9924b1614b47f0509366b0",
          "message": "feat(cimb): add CIMB Singapore credit card statements\n\nParses the CIMB Singapore credit card layout: posting and transaction\ndates, bracketed credits (cashback, payments), the previous balance,\nthe card's last 4 digits, and the payment slip's due date, current\nbalance and minimum payment.\n\nThe fixture is a redacted dump of a real Visa Signature statement.\nStatements with several cards and foreign-currency rows are not covered.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-18T16:38:16+08:00",
          "tree_id": "eb8cc01ce936cdb4c354fae42da316218cfb92fb",
          "url": "https://github.com/benjamin-awd/monopoly/commit/4dd51b93b6b88b5d0c9924b1614b47f0509366b0"
        },
        "date": 1797583163952,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.48474973366,
            "range": "± 0.0016465713829832663",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.78050725704,
            "range": "± 0.010605506731175862",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "330b353d31049599fed5efa2cf3bc20a4244c332",
          "message": "chore(main): release 0.23.11",
          "timestamp": "2026-12-18T16:46:32+08:00",
          "tree_id": "3a5fc60fbb25b8ddc90cf18b7a37d907bd31ea56",
          "url": "https://github.com/benjamin-awd/monopoly/commit/330b353d31049599fed5efa2cf3bc20a4244c332"
        },
        "date": 1797583672080,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6554503513000001,
            "range": "± 0.007747318633685281",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.08142107072,
            "range": "± 0.05759747580402893",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "d6488fb1305cdcbb97c06a4dd3dca99592edb9a8",
          "message": "docs: link Statement Sensei from the README\n\nPoint the Streamlit badge at the Statement Sensei app and mention it as\nthe GUI option.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-20T16:33:38+08:00",
          "tree_id": "753d52c85d9ba36d684e25a34691890bf1cb9727",
          "url": "https://github.com/benjamin-awd/monopoly/commit/d6488fb1305cdcbb97c06a4dd3dca99592edb9a8"
        },
        "date": 1797755690296,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6004098041600001,
            "range": "± 0.002309391524201535",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.95555255886,
            "range": "± 0.006309580670391707",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "d6488fb1305cdcbb97c06a4dd3dca99592edb9a8",
          "message": "docs: link Statement Sensei from the README\n\nPoint the Streamlit badge at the Statement Sensei app and mention it as\nthe GUI option.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-20T08:32:42Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/d6488fb1305cdcbb97c06a4dd3dca99592edb9a8"
        },
        "date": 1797862719344,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.54999533482,
            "range": "± 0.012835077858995661",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.84816960692,
            "range": "± 0.05543041938767105",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2485f0c57b5894dbfaa92689ec681fa6274537c5",
          "message": "Merge pull request #390 from benjamin-awd/feat/uob-debit-account",
          "timestamp": "2026-12-22T18:12:26+08:00",
          "tree_id": "165984fe6a2244f3ce6b7ced41cfeacefea2a58e",
          "url": "https://github.com/benjamin-awd/monopoly/commit/2485f0c57b5894dbfaa92689ec681fa6274537c5"
        },
        "date": 1797934419300,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.48488098728000006,
            "range": "± 0.005475131094553996",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7838560571800001,
            "range": "± 0.026213408164657004",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "46f278ccd30bcfc3db2f8cc93ea65a70d8da5ef9",
          "message": "chore(main): release 0.23.12",
          "timestamp": "2026-12-22T18:18:19+08:00",
          "tree_id": "cf0e13b172e380cb33373c114f864d2896155db8",
          "url": "https://github.com/benjamin-awd/monopoly/commit/46f278ccd30bcfc3db2f8cc93ea65a70d8da5ef9"
        },
        "date": 1797934798624,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.35992533138000005,
            "range": "± 0.0064964541593773755",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.56792027534,
            "range": "± 0.018563802597233336",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "a6385197c9ea23a6fd17597fcbc2520a65a9ef4f",
          "message": "chore(main): release 0.23.12",
          "timestamp": "2026-12-22T18:18:19+08:00",
          "tree_id": "e5220b35f89381bd442401519672946dbe0523f7",
          "url": "https://github.com/benjamin-awd/monopoly/commit/a6385197c9ea23a6fd17597fcbc2520a65a9ef4f"
        },
        "date": 1797946179093,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.680594743,
            "range": "± 0.007517403352962336",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.08889666558,
            "range": "± 0.054527788168235995",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "2260a5bb9b52c5d74708658dee641f7a34a8cf49",
          "message": "feat: list each card or account with its name and amount due\n\nThe JSON envelope gains `accounts`: the last 4 digits, product name and\namount owed of every card or account on the statement. Patterns cover\nCIMB, Citibank, DBS, HSBC, OCBC and UOB.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55Sx7yzcd6wyXNsVoVa",
          "timestamp": "2026-12-22T21:56:10+08:00",
          "tree_id": "f4d5ee592933294a888d87a17f57c9ff5c556ae2",
          "url": "https://github.com/benjamin-awd/monopoly/commit/2260a5bb9b52c5d74708658dee641f7a34a8cf49"
        },
        "date": 1797947848357,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6055999486199999,
            "range": "± 0.0030552947529125796",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.9578763260800001,
            "range": "± 0.01166438641924298",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "3ae690f67d94e5f12c961dfa6205cd8038f508f4",
          "message": "chore: refuse commits that hold a real-looking card number\n\nA pre-commit hook scans files and commit messages for numbers that pass\nthe Luhn checksum, and CI repeats the file scan. Two made-up numbers in\nthe test samples passed it, so they change.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55Sx7yzcd6wyXNsVoVa",
          "timestamp": "2026-12-22T21:56:20+08:00",
          "tree_id": "b5b128f9e2abdcca1f2033533c74504b7258b8c8",
          "url": "https://github.com/benjamin-awd/monopoly/commit/3ae690f67d94e5f12c961dfa6205cd8038f508f4"
        },
        "date": 1797947939030,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.65789548218,
            "range": "± 0.0057903101576635635",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.1253817833,
            "range": "± 0.1507437781590019",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "7cd5ecc470104633658c703f7e2f44775b64a8ee",
          "message": "test: use an obviously made-up Bank of America account number\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-22T22:04:56+08:00",
          "tree_id": "ccdc020946fd8d1018728626d0d56f098eeea3bc",
          "url": "https://github.com/benjamin-awd/monopoly/commit/7cd5ecc470104633658c703f7e2f44775b64a8ee"
        },
        "date": 1797948380605,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.49772260474,
            "range": "± 0.009221474888258734",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.8137187422000001,
            "range": "± 0.026228549024722814",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "2c372091a5862a3c622fe87217a8a48a8dc01f8d",
          "message": "test: use obviously made-up card and account numbers\n\nSeveral examples in fixtures and comments looked like real numbers. The\nlast 4 digits stay the same, so transaction ids and snapshots don't change.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-22T22:06:08+08:00",
          "tree_id": "4617eb04ff3008859afe0f265825f7763544d187",
          "url": "https://github.com/benjamin-awd/monopoly/commit/2c372091a5862a3c622fe87217a8a48a8dc01f8d"
        },
        "date": 1797948462759,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6491624551200001,
            "range": "± 0.0042115547422119405",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.05483353054,
            "range": "± 0.031211120550101504",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "b8bed83e0d084c61e29376509f6261051e8a1fee",
          "message": "chore(main): release 0.23.13",
          "timestamp": "2026-12-22T22:06:54+08:00",
          "tree_id": "2d77730f97478553f552e3765a503a503051ddb3",
          "url": "https://github.com/benjamin-awd/monopoly/commit/b8bed83e0d084c61e29376509f6261051e8a1fee"
        },
        "date": 1797948543296,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6459931721000001,
            "range": "± 0.007424721397398528",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.03159727048,
            "range": "± 0.0316447651158654",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "42544b527ac791bd36204d841d2ae16edb8b002b",
          "message": "Merge pull request #396 from benjamin-awd/worktree-harden-actions",
          "timestamp": "2026-12-23T13:46:42+08:00",
          "tree_id": "aae6a2ef9f6502a1584244c802411f947413afdb",
          "url": "https://github.com/benjamin-awd/monopoly/commit/42544b527ac791bd36204d841d2ae16edb8b002b"
        },
        "date": 1798004866649,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.37035209652,
            "range": "± 0.019119822801518922",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.5277563999400001,
            "range": "± 0.006788710269529386",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "85deb3a41a2135e193ed260188cc91ecc42dbe32",
          "message": "Merge pull request #399 from benjamin-awd/fix/security-deps\n\ndeps!: require patched Pillow and pdfminer.six",
          "timestamp": "2026-12-23T13:54:00+08:00",
          "tree_id": "798a939fd7a8b61402433b912abab67639a3a5d0",
          "url": "https://github.com/benjamin-awd/monopoly/commit/85deb3a41a2135e193ed260188cc91ecc42dbe32"
        },
        "date": 1798005335995,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.685015121,
            "range": "± 0.006617734693222904",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.08600103532,
            "range": "± 0.04849528935018964",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4f8f18a8c02521bfd539b0c92e9c8f1103694812",
          "message": "Merge pull request #400 from benjamin-awd/release-please--branches--main--components--monopoly-core\n\nchore(main): release 0.24.0",
          "timestamp": "2026-12-23T13:56:08+08:00",
          "tree_id": "f6cfead3315cd43d5e604321787c46afcc4c101b",
          "url": "https://github.com/benjamin-awd/monopoly/commit/4f8f18a8c02521bfd539b0c92e9c8f1103694812"
        },
        "date": 1798005434164,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.37147358254,
            "range": "± 0.03595432338668909",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.5436542335000001,
            "range": "± 0.008269551233790978",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "58b22b93fecf510a64c1f5f24745370e4c7f573a",
          "message": "build(deps): keep Ghostscript as the OCR rasterizer\n\nocrmypdf 17 changed the default tool that turns pages into images. On\nrasterized HSBC statements that default found fewer transactions than\nocrmypdf 16 did; Ghostscript gives the same counts as before.\n\nocrmypdf 16 rejects the rasterizer option, so the minimum is now 17.15.1.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-23T15:13:58+08:00",
          "tree_id": "0c6491482ef1468d321c922704299eff0dd810ad",
          "url": "https://github.com/benjamin-awd/monopoly/commit/58b22b93fecf510a64c1f5f24745370e4c7f573a"
        },
        "date": 1798010155662,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.6592929736,
            "range": "± 0.008274238078627929",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.0766398367199999,
            "range": "± 0.10621812198274908",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "53968cc60498225539c90d1c1d530485091b2d3e",
          "message": "feat: support Python 3.15\n\nPython 3.15 rejects parsing a day of month without a year. dateparser 1.2\nrelied on that, so day-first dates were silently read as month-first.\nRequire dateparser 1.3.0, which adds the year itself.\n\nLock lxml, cffi and regex to releases with 3.15 wheels.\n\ndateparser 1.5 reads YYYY-MM-DD as ISO whatever the date order, so the\ndate order test now uses a date that is really ambiguous.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-24T19:16:22+08:00",
          "tree_id": "2889f9aa135a570468c52a0c05da429df2614ef2",
          "url": "https://github.com/benjamin-awd/monopoly/commit/53968cc60498225539c90d1c1d530485091b2d3e"
        },
        "date": 1798111054556,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.34189695382000007,
            "range": "± 0.010457503591402436",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.5502633617400001,
            "range": "± 0.021365448955900944",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "e76637545969a289d9b4f9dd2313beff0fceb0b8",
          "message": "fix(cli): say totals could not be checked\n\nSome banks do print totals, but only per page, so \"no totals to check\nagainst\" was wrong for them.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-25T14:37:20+08:00",
          "tree_id": "0b69080acb0c8bd62e93a4438f2a3f7fc65f9634",
          "url": "https://github.com/benjamin-awd/monopoly/commit/e76637545969a289d9b4f9dd2313beff0fceb0b8"
        },
        "date": 1798180727527,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.5762016484200001,
            "range": "± 0.0035121137593752344",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.96694072378,
            "range": "± 0.01350217704505629",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "3a14d34d8f5acf44e1f7dfdde1ffad362939ab89",
          "message": "fix(statements): keep the column direction when no marker follows\n\nWith `multiline_direction` on, a next line without a marker cleared the\ndirection already read from the amount's column, so refunds came out as\nspending.\n\nAlso raise again when a debit row has neither a marker nor a match, and\nstop describing the column code as debit-only.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-25T14:46:33+08:00",
          "tree_id": "02409ee0dff07b5c9ffe94ac18e2437d5a6bf04b",
          "url": "https://github.com/benjamin-awd/monopoly/commit/3a14d34d8f5acf44e1f7dfdde1ffad362939ab89"
        },
        "date": 1798181285204,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.45095126572,
            "range": "± 0.00306848647151379",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7618262514200002,
            "range": "± 0.011872541189376267",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "49699333+dependabot[bot]@users.noreply.github.com",
            "name": "dependabot[bot]",
            "username": "dependabot[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "ca396db49d1227debba9e6d9e49bc1800df6ccbe",
          "message": "build(deps): bump astral-sh/setup-uv\n\nBumps the deps group with 1 update: [astral-sh/setup-uv](https://github.com/astral-sh/setup-uv).\n\n\nUpdates `astral-sh/setup-uv` from 7.6.0 to 10.4.2\n- [Release notes](https://github.com/astral-sh/setup-uv/releases)\n- [Commits](https://github.com/astral-sh/setup-uv/compare/37802adc94f370d6bfd71619e3f0bf239e1f3b78...36300bab3f61b84e19f32b6bd26b7897f3c7e951)\n\n---\nupdated-dependencies:\n- dependency-name: astral-sh/setup-uv\n  dependency-version: 10.4.2\n  dependency-type: direct:production\n  update-type: version-update:semver-major\n  dependency-group: deps\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>",
          "timestamp": "2026-12-25T15:03:43+08:00",
          "tree_id": "7d99abd45b9617b7f2017a315471c433972cdfbb",
          "url": "https://github.com/benjamin-awd/monopoly/commit/ca396db49d1227debba9e6d9e49bc1800df6ccbe"
        },
        "date": 1798182290968,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.34285490248,
            "range": "± 0.015524661783429893",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.54116211418,
            "range": "± 0.012669396431902605",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "f919731dfd0c238eec8db8ca4ebd6b16004e7385",
          "message": "refactor(statements): add previous balances in CreditStatement only\n\nDrop the empty hook on BaseStatement, a margin fallback that could never apply, and tests that repeated test_transaction_extraction.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-25T15:48:36+08:00",
          "tree_id": "7d9cc9db09724ce5b193abf397b1020fa1a28e78",
          "url": "https://github.com/benjamin-awd/monopoly/commit/f919731dfd0c238eec8db8ca4ebd6b16004e7385"
        },
        "date": 1798184989860,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.4586901202600001,
            "range": "± 0.011874605591869846",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.66904665496,
            "range": "± 0.03336476481805078",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "0f294bd467c87957ea70498e37ef36e3d9f12a5f",
          "message": "chore(main): release 0.24.1",
          "timestamp": "2026-12-25T15:51:39+08:00",
          "tree_id": "a8a485a4a149c5722a3b2376b4066a069fa0db2d",
          "url": "https://github.com/benjamin-awd/monopoly/commit/0f294bd467c87957ea70498e37ef36e3d9f12a5f"
        },
        "date": 1798185190053,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.59235046044,
            "range": "± 0.016996166076659422",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.0118488288,
            "range": "± 0.08236280890968137",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "61d98c00bcbf6edbd036653e5d3a8c150f6fb4fd",
          "message": "refactor!: remove the unused ocr_identifiers setting\n\nNothing has acted on it since parser creation moved into the CLI, so\nsetting it on a bank had no effect. OCR runs only when asked for with\n`--ocr`.\n\nBREAKING CHANGE: `PdfConfig.ocr_identifiers` and `PdfParser.ocr_available` are removed. To apply OCR to scanned statements, catch `MissingOCRError` and call `PdfParser.apply_ocr()`.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55TyYagpc2BCNg9qE16",
          "timestamp": "2026-12-25T21:17:59+08:00",
          "tree_id": "775252214310ff3357d52d94c0036f493d27e793",
          "url": "https://github.com/benjamin-awd/monopoly/commit/61d98c00bcbf6edbd036653e5d3a8c150f6fb4fd"
        },
        "date": 1798204776805,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.58026614164,
            "range": "± 0.0048262541114396105",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 1.0054600326,
            "range": "± 0.011259884284448516",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "committer": {
            "name": "Benjamin Dornel",
            "username": "benjamin-awd",
            "email": "benjamindornel@gmail.com"
          },
          "id": "61d98c00bcbf6edbd036653e5d3a8c150f6fb4fd",
          "message": "refactor!: remove the unused ocr_identifiers setting\n\nNothing has acted on it since parser creation moved into the CLI, so\nsetting it on a bank had no effect. OCR runs only when asked for with\n`--ocr`.\n\nBREAKING CHANGE: `PdfConfig.ocr_identifiers` and `PdfParser.ocr_available` are removed. To apply OCR to scanned statements, catch `MissingOCRError` and call `PdfParser.apply_ocr()`.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55TyYagpc2BCNg9qE16",
          "timestamp": "2026-12-25T11:56:22Z",
          "url": "https://github.com/benjamin-awd/monopoly/commit/61d98c00bcbf6edbd036653e5d3a8c150f6fb4fd"
        },
        "date": 1798472367589,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.4783354294800001,
            "range": "± 0.006662397089588287",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7717938763400001,
            "range": "± 0.016311543881265534",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "af7cb78e17d98d92bde011fbc1a9e93609dad64c",
          "message": "feat(statements): read rewards points from UOB, Citibank, HSBC and DBS\n\nAdds `CreditStatement.points_summary` and a `points_summary` list in the\nJSON output, in each bank's own points. A summary whose figures don't add\nup to the printed balance is dropped with a warning.\n\nHSBC prints its points in the column that `page_bbox` crops off, so a page\nnow keeps its uncropped text as well.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55U8hkQP9HQWkGT2m6g",
          "timestamp": "2026-12-31T15:36:07+08:00",
          "tree_id": "2d3f1c41a372a62e01fa568394d4eed833ab87e2",
          "url": "https://github.com/benjamin-awd/monopoly/commit/af7cb78e17d98d92bde011fbc1a9e93609dad64c"
        },
        "date": 1798702656635,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.5372543847600001,
            "range": "± 0.012108883926800608",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.8213251729,
            "range": "± 0.023901396517470218",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "6f9dfd32002e4d3df1208981af34d6673c189e36",
          "message": "build: run ty as a pre-commit hook\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55U8hkQP9HQWkGT2m6g",
          "timestamp": "2026-12-31T15:39:19+08:00",
          "tree_id": "d5bd178cdb0cbe0a123766f3a6eb61dde9a63119",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6f9dfd32002e4d3df1208981af34d6673c189e36"
        },
        "date": 1798702837900,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.37187408056,
            "range": "± 0.035002927893989406",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.55205484742,
            "range": "± 0.008870354559645808",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "9b693451390cbd0194f69f693ac1c52810617adb",
          "message": "feat(cli)!: save Gemini results like any other statement\n\n`--parser gemini` had its own CSV writer, which ignored `--format json` and\ngave two statements from the same bank and month the same name. A Gemini\nresult is now a `ParsedStatement`, so it is printed and saved by the same\ncode as the rest.\n\nBREAKING CHANGE: files saved with `--parser gemini` use the standard name,\ne.g. `hsbc-credit-2023-06-b960bf.csv` instead of `hsbc-2023-06.csv`, and\n`--format json` now saves JSON instead of a CSV.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55U8hkQP9HQWkGT2m6g",
          "timestamp": "2026-12-31T16:17:48+08:00",
          "tree_id": "359284d6c62cb2d481abd521ad2e3d050934fdcf",
          "url": "https://github.com/benjamin-awd/monopoly/commit/9b693451390cbd0194f69f693ac1c52810617adb"
        },
        "date": 1798705151972,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.4549506468800001,
            "range": "± 0.07060387620030248",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.75357641418,
            "range": "± 0.015476552816968567",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "323d31721acccfe05b944c19a9f901ed65a3abed",
          "message": "refactor(statements)!: find the withdrawal and deposit columns on each page\n\nThe header line of the first page was passed from the bank to the\nstatement, then used to look up the column names again on every page. Each\npage's own header is now read once, by `ColumnLayout.find()`.\n\nThis also fixes a withdrawal read as a deposit when a later page words its\nheadings differently, e.g. \"WITHDRAWAL\" after \"WITHDRAWAL(S)\".\n\nBREAKING CHANGE: statements no longer take a `header` argument, and\n`BankBase.statement_candidates()` is replaced by `select_config()`.\n`StatementConfig.find_header()`, `config.Candidate` and the statements'\n`get_*_pos()` methods are removed.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55U8hkQP9HQWkGT2m6g",
          "timestamp": "2026-12-31T16:49:33+08:00",
          "tree_id": "7fd793f69140301fef4772d73ca5a512c2862283",
          "url": "https://github.com/benjamin-awd/monopoly/commit/323d31721acccfe05b944c19a9f901ed65a3abed"
        },
        "date": 1798707071921,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.50922446586,
            "range": "± 0.0020076810496680773",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.8905908848000001,
            "range": "± 0.01887432228386595",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "6ab4fce7a3d75a49a21ccdb57459e50ecc8c231a",
          "message": "fix(ocr): keep the file path after OCR\n\nOCR returned a document without its path, so `--ocr --preserve-filename`\nsaved under a generated name, and a statement date could not be read from\nthe file name.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Rcy55U8hkQP9HQWkGT2m6g",
          "timestamp": "2026-12-31T16:50:15+08:00",
          "tree_id": "ab69311499ee583ce43ba6a9f4b19ceb6f856736",
          "url": "https://github.com/benjamin-awd/monopoly/commit/6ab4fce7a3d75a49a21ccdb57459e50ecc8c231a"
        },
        "date": 1798707153128,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.44914444796,
            "range": "± 0.005529444291046452",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.7509030254400001,
            "range": "± 0.012815563664006558",
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "351367760+monopoly-release[bot]@users.noreply.github.com",
            "name": "monopoly-release[bot]",
            "username": "monopoly-release[bot]"
          },
          "committer": {
            "email": "benjamindornel@gmail.com",
            "name": "Benjamin Dornel",
            "username": "benjamin-awd"
          },
          "distinct": true,
          "id": "ae60b51227e3ea46248351ac5d8d4b73c2e3d3e2",
          "message": "chore(main): release 0.25.0",
          "timestamp": "2026-12-31T17:00:36+08:00",
          "tree_id": "2017aaab5104373c77b537dc322580bb5d9e5d14",
          "url": "https://github.com/benjamin-awd/monopoly/commit/ae60b51227e3ea46248351ac5d8d4b73c2e3d3e2"
        },
        "date": 1798707710703,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Single file",
            "value": 0.36944969374000003,
            "range": "± 0.03303306908852102",
            "unit": "s"
          },
          {
            "name": "Integration (10 banks)",
            "value": 0.5706837594799999,
            "range": "± 0.02365184026658171",
            "unit": "s"
          }
        ]
      }
    ]
  }
}