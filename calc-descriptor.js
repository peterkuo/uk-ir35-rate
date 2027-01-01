'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "uk-ir35-rate",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "GB",
    "jurisdiction": "UK-HMRC",
    "taxYear": "2026-27",
    "effectiveFrom": "2026-04-06",
    "effectiveTo": "2027-04-05",
    "reviewDue": "2027-04-01",
    "authority": "HM Revenue & Customs (GOV.UK)",
    "officialUrl": "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/London",
    "sources": [
      "HMRC Rates and Thresholds for Employers 2026 to 2027 (Employer NI 15% above £5,000 ST; Employee NI 8% / 2%)",
      "HMRC Tax on Dividends 2026–27 (£500 allowance; 10.75% / 35.75% / 39.35%)"
    ],
    "exclusions": [
      "Does not model pension salary sacrifice, student loan repayments, VAT Flat Rate Scheme, or IR35 status determination."
    ],
    "assumptions": [
      "GBP minor units (pence), HALF_UP rounding. Supports 2026/27 (default) and 2025/26 comparison rates, rUK and Scotland Income Tax bands."
    ]
  },
  "ruleSets": [
    {
      "id": "uk-ir35-2026-27",
      "from": "2026-04-06",
      "toExclusive": "2027-04-06",
      "paramsRef": "uk2026_27"
    },
    {
      "id": "uk-ir35-2025-26",
      "from": "2025-04-06",
      "toExclusive": "2026-04-06",
      "paramsRef": "uk2025_26"
    }
  ],
  "format": {
    "currency": "GBP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "dayRate",
      "type": "money",
      "min": "5000",
      "max": "1000000",
      "default": "550",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "workingDays",
      "type": "integer",
      "min": "1",
      "max": "365",
      "default": "220",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxYear",
      "type": "enum",
      "options": [
        "2026-27",
        "2025-26"
      ],
      "default": "2026-27",
      "privacy": "public",
      "required": true
    },
    {
      "id": "nation",
      "type": "enum",
      "options": [
        "ruk",
        "scotland"
      ],
      "default": "ruk",
      "privacy": "public",
      "required": true
    },
    {
      "id": "umbrellaMarginWeekly",
      "type": "money",
      "min": "0",
      "max": "50000",
      "default": "25",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "applyLevy",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "ltdExpensesAnnual",
      "type": "money",
      "min": "0",
      "max": "20000000",
      "default": "1800",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "directorSalary",
      "type": "enum",
      "options": [
        "12570",
        "5000"
      ],
      "default": "12570",
      "privacy": "public",
      "required": true
    },
    {
      "id": "employmentAllowance",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "dividendCap",
      "type": "enum",
      "options": [
        "all",
        "basic",
        "100k"
      ],
      "default": "all",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-550-220",
      "kind": "synthetic",
      "values": {
        "dayRate": "550",
        "workingDays": "220",
        "taxYear": "2026-27",
        "nation": "ruk",
        "umbrellaMarginWeekly": "25",
        "applyLevy": true,
        "ltdExpensesAnnual": "1800",
        "directorSalary": "12570",
        "employmentAllowance": false,
        "dividendCap": "all"
      }
    }
  ],
  "params": {
    "uk2026_27": {
      "invDen": "1163346419214",
      "fundDen": "355971",
      "paDefault": "1257000",
      "niSecondaryThreshold": "500000",
      "niEmployerRateBps": "1500",
      "levyRateBps": "50",
      "dir5k": "500000",
      "dir12570": "1257000",
      "niUpperLimit": "5027000",
      "taperStart": "10000000",
      "divAllowance": "50000",
      "paReductionBands": [
        {
          "upTo": "10000000",
          "rateNum": "0"
        },
        {
          "upTo": "12514000",
          "rateNum": "1"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "totalTaxableBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "10000000",
          "rateNum": "2"
        },
        {
          "upTo": "12514000",
          "rateNum": "3"
        },
        {
          "upTo": null,
          "rateNum": "2"
        }
      ],
      "profitBandsDir5kOrNoNi5k": [
        {
          "upTo": "500000",
          "rateNum": "0"
        },
        {
          "upTo": null,
          "rateNum": "1"
        }
      ],
      "profitBandsDir12570EA": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": null,
          "rateNum": "1"
        }
      ],
      "profitBandsDir12570NoEA": [
        {
          "upTo": "1370550",
          "rateNum": "0"
        },
        {
          "upTo": null,
          "rateNum": "1"
        }
      ],
      "dirSalBands5k": [
        {
          "upTo": "500000",
          "rateNum": "11500"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "dirSalBands12570EA": [
        {
          "upTo": "1257000",
          "rateNum": "11500"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "dirSalBands12570NoEA": [
        {
          "upTo": "500000",
          "rateNum": "11500"
        },
        {
          "upTo": "1370550",
          "rateNum": "10000"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "fundBandsLevy": [
        {
          "upTo": "502500",
          "rateNum": "354200"
        },
        {
          "upTo": null,
          "rateNum": "308200"
        }
      ],
      "fundBandsNoLevy": [
        {
          "upTo": "500000",
          "rateNum": "355971"
        },
        {
          "upTo": null,
          "rateNum": "309540"
        }
      ],
      "salToFundLevy": [
        {
          "upTo": "500000",
          "rateNum": "10050"
        },
        {
          "upTo": null,
          "rateNum": "11550"
        }
      ],
      "salToFundNoLevy": [
        {
          "upTo": "500000",
          "rateNum": "10000"
        },
        {
          "upTo": null,
          "rateNum": "11500"
        }
      ],
      "empNiBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "5027000",
          "rateNum": "800"
        },
        {
          "upTo": null,
          "rateNum": "200"
        }
      ],
      "corpTaxBands": [
        {
          "upTo": "5000000",
          "rateNum": "1900"
        },
        {
          "upTo": "25000000",
          "rateNum": "2650"
        },
        {
          "upTo": null,
          "rateNum": "2500"
        }
      ],
      "corpDistBands": [
        {
          "upTo": "5000000",
          "rateNum": "8100"
        },
        {
          "upTo": "25000000",
          "rateNum": "7350"
        },
        {
          "upTo": null,
          "rateNum": "7500"
        }
      ],
      "rukGrossTaxBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "5027000",
          "rateNum": "4000"
        },
        {
          "upTo": "10000000",
          "rateNum": "8000"
        },
        {
          "upTo": "12514000",
          "rateNum": "12000"
        },
        {
          "upTo": null,
          "rateNum": "9000"
        }
      ],
      "scot26GrossTaxBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "1653700",
          "rateNum": "3800"
        },
        {
          "upTo": "2952600",
          "rateNum": "4000"
        },
        {
          "upTo": "4366200",
          "rateNum": "4200"
        },
        {
          "upTo": "7500000",
          "rateNum": "8400"
        },
        {
          "upTo": "10000000",
          "rateNum": "9000"
        },
        {
          "upTo": "12514000",
          "rateNum": "13500"
        },
        {
          "upTo": null,
          "rateNum": "9600"
        }
      ],
      "scot25GrossTaxBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "1539700",
          "rateNum": "3800"
        },
        {
          "upTo": "2749100",
          "rateNum": "4000"
        },
        {
          "upTo": "4366200",
          "rateNum": "4200"
        },
        {
          "upTo": "7500000",
          "rateNum": "8400"
        },
        {
          "upTo": "10000000",
          "rateNum": "9000"
        },
        {
          "upTo": "12514000",
          "rateNum": "13500"
        },
        {
          "upTo": null,
          "rateNum": "9600"
        }
      ],
      "rukBands": [
        {
          "upTo": "3770000",
          "rateNum": "2000"
        },
        {
          "upTo": "12514000",
          "rateNum": "4000"
        },
        {
          "upTo": null,
          "rateNum": "4500"
        }
      ],
      "scotBands2026": [
        {
          "upTo": "396700",
          "rateNum": "1900"
        },
        {
          "upTo": "1695600",
          "rateNum": "2000"
        },
        {
          "upTo": "3109200",
          "rateNum": "2100"
        },
        {
          "upTo": "6243000",
          "rateNum": "4200"
        },
        {
          "upTo": "12514000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "4800"
        }
      ],
      "scotBands2025": [
        {
          "upTo": "282700",
          "rateNum": "1900"
        },
        {
          "upTo": "1492100",
          "rateNum": "2000"
        },
        {
          "upTo": "3109200",
          "rateNum": "2100"
        },
        {
          "upTo": "6243000",
          "rateNum": "4200"
        },
        {
          "upTo": "12514000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "4800"
        }
      ],
      "divBands2026": [
        {
          "upTo": "3770000",
          "rateNum": "1075"
        },
        {
          "upTo": "12514000",
          "rateNum": "3575"
        },
        {
          "upTo": null,
          "rateNum": "3935"
        }
      ],
      "divBands2025": [
        {
          "upTo": "3770000",
          "rateNum": "875"
        },
        {
          "upTo": "12514000",
          "rateNum": "3375"
        },
        {
          "upTo": null,
          "rateNum": "3935"
        }
      ],
      "invRukBands": [
        {
          "upTo": "1257000",
          "rateNum": "1163346419214"
        },
        {
          "upTo": "3971400",
          "rateNum": "1615758915575"
        },
        {
          "upTo": "6855740",
          "rateNum": "2005769688300"
        },
        {
          "upTo": "7811060",
          "rateNum": "3061437945300"
        },
        {
          "upTo": null,
          "rateNum": "2194993243800"
        }
      ],
      "invScotBands2026": [
        {
          "upTo": "1257000",
          "rateNum": "1163346419214"
        },
        {
          "upTo": "1546591",
          "rateNum": "1593625231800"
        },
        {
          "upTo": "2481799",
          "rateNum": "1615758915575"
        },
        {
          "upTo": "3485455",
          "rateNum": "1638516083400"
        },
        {
          "upTo": "3815855",
          "rateNum": "2326692838428"
        },
        {
          "upTo": "5200735",
          "rateNum": "2077404320025"
        },
        {
          "upTo": "6525735",
          "rateNum": "2194993243800"
        },
        {
          "upTo": "7292505",
          "rateNum": "3814250554800"
        },
        {
          "upTo": null,
          "rateNum": "2326692838428"
        }
      ],
      "invScotBands2025": [
        {
          "upTo": "1257000",
          "rateNum": "1163346419214"
        },
        {
          "upTo": "1463371",
          "rateNum": "1593625231800"
        },
        {
          "upTo": "2334139",
          "rateNum": "1615758915575"
        },
        {
          "upTo": "3482280",
          "rateNum": "1638516083400"
        },
        {
          "upTo": "3812680",
          "rateNum": "2326692838428"
        },
        {
          "upTo": "5197560",
          "rateNum": "2077404320025"
        },
        {
          "upTo": "6522560",
          "rateNum": "2194993243800"
        },
        {
          "upTo": "7289330",
          "rateNum": "3814250554800"
        },
        {
          "upTo": null,
          "rateNum": "2326692838428"
        }
      ]
    },
    "uk2025_26": {
      "invDen": "1163346419214",
      "fundDen": "355971",
      "paDefault": "1257000",
      "niSecondaryThreshold": "500000",
      "niEmployerRateBps": "1500",
      "levyRateBps": "50",
      "dir5k": "500000",
      "dir12570": "1257000",
      "niUpperLimit": "5027000",
      "taperStart": "10000000",
      "divAllowance": "50000",
      "paReductionBands": [
        {
          "upTo": "10000000",
          "rateNum": "0"
        },
        {
          "upTo": "12514000",
          "rateNum": "1"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "totalTaxableBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "10000000",
          "rateNum": "2"
        },
        {
          "upTo": "12514000",
          "rateNum": "3"
        },
        {
          "upTo": null,
          "rateNum": "2"
        }
      ],
      "profitBandsDir5kOrNoNi5k": [
        {
          "upTo": "500000",
          "rateNum": "0"
        },
        {
          "upTo": null,
          "rateNum": "1"
        }
      ],
      "profitBandsDir12570EA": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": null,
          "rateNum": "1"
        }
      ],
      "profitBandsDir12570NoEA": [
        {
          "upTo": "1370550",
          "rateNum": "0"
        },
        {
          "upTo": null,
          "rateNum": "1"
        }
      ],
      "dirSalBands5k": [
        {
          "upTo": "500000",
          "rateNum": "11500"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "dirSalBands12570EA": [
        {
          "upTo": "1257000",
          "rateNum": "11500"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "dirSalBands12570NoEA": [
        {
          "upTo": "500000",
          "rateNum": "11500"
        },
        {
          "upTo": "1370550",
          "rateNum": "10000"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "fundBandsLevy": [
        {
          "upTo": "502500",
          "rateNum": "354200"
        },
        {
          "upTo": null,
          "rateNum": "308200"
        }
      ],
      "fundBandsNoLevy": [
        {
          "upTo": "500000",
          "rateNum": "355971"
        },
        {
          "upTo": null,
          "rateNum": "309540"
        }
      ],
      "salToFundLevy": [
        {
          "upTo": "500000",
          "rateNum": "10050"
        },
        {
          "upTo": null,
          "rateNum": "11550"
        }
      ],
      "salToFundNoLevy": [
        {
          "upTo": "500000",
          "rateNum": "10000"
        },
        {
          "upTo": null,
          "rateNum": "11500"
        }
      ],
      "empNiBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "5027000",
          "rateNum": "800"
        },
        {
          "upTo": null,
          "rateNum": "200"
        }
      ],
      "corpTaxBands": [
        {
          "upTo": "5000000",
          "rateNum": "1900"
        },
        {
          "upTo": "25000000",
          "rateNum": "2650"
        },
        {
          "upTo": null,
          "rateNum": "2500"
        }
      ],
      "corpDistBands": [
        {
          "upTo": "5000000",
          "rateNum": "8100"
        },
        {
          "upTo": "25000000",
          "rateNum": "7350"
        },
        {
          "upTo": null,
          "rateNum": "7500"
        }
      ],
      "rukGrossTaxBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "5027000",
          "rateNum": "4000"
        },
        {
          "upTo": "10000000",
          "rateNum": "8000"
        },
        {
          "upTo": "12514000",
          "rateNum": "12000"
        },
        {
          "upTo": null,
          "rateNum": "9000"
        }
      ],
      "scot26GrossTaxBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "1653700",
          "rateNum": "3800"
        },
        {
          "upTo": "2952600",
          "rateNum": "4000"
        },
        {
          "upTo": "4366200",
          "rateNum": "4200"
        },
        {
          "upTo": "7500000",
          "rateNum": "8400"
        },
        {
          "upTo": "10000000",
          "rateNum": "9000"
        },
        {
          "upTo": "12514000",
          "rateNum": "13500"
        },
        {
          "upTo": null,
          "rateNum": "9600"
        }
      ],
      "scot25GrossTaxBands": [
        {
          "upTo": "1257000",
          "rateNum": "0"
        },
        {
          "upTo": "1539700",
          "rateNum": "3800"
        },
        {
          "upTo": "2749100",
          "rateNum": "4000"
        },
        {
          "upTo": "4366200",
          "rateNum": "4200"
        },
        {
          "upTo": "7500000",
          "rateNum": "8400"
        },
        {
          "upTo": "10000000",
          "rateNum": "9000"
        },
        {
          "upTo": "12514000",
          "rateNum": "13500"
        },
        {
          "upTo": null,
          "rateNum": "9600"
        }
      ],
      "rukBands": [
        {
          "upTo": "3770000",
          "rateNum": "2000"
        },
        {
          "upTo": "12514000",
          "rateNum": "4000"
        },
        {
          "upTo": null,
          "rateNum": "4500"
        }
      ],
      "scotBands2026": [
        {
          "upTo": "396700",
          "rateNum": "1900"
        },
        {
          "upTo": "1695600",
          "rateNum": "2000"
        },
        {
          "upTo": "3109200",
          "rateNum": "2100"
        },
        {
          "upTo": "6243000",
          "rateNum": "4200"
        },
        {
          "upTo": "12514000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "4800"
        }
      ],
      "scotBands2025": [
        {
          "upTo": "282700",
          "rateNum": "1900"
        },
        {
          "upTo": "1492100",
          "rateNum": "2000"
        },
        {
          "upTo": "3109200",
          "rateNum": "2100"
        },
        {
          "upTo": "6243000",
          "rateNum": "4200"
        },
        {
          "upTo": "12514000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "4800"
        }
      ],
      "divBands2026": [
        {
          "upTo": "3770000",
          "rateNum": "1075"
        },
        {
          "upTo": "12514000",
          "rateNum": "3575"
        },
        {
          "upTo": null,
          "rateNum": "3935"
        }
      ],
      "divBands2025": [
        {
          "upTo": "3770000",
          "rateNum": "875"
        },
        {
          "upTo": "12514000",
          "rateNum": "3375"
        },
        {
          "upTo": null,
          "rateNum": "3935"
        }
      ],
      "invRukBands": [
        {
          "upTo": "1257000",
          "rateNum": "1163346419214"
        },
        {
          "upTo": "3971400",
          "rateNum": "1615758915575"
        },
        {
          "upTo": "6855740",
          "rateNum": "2005769688300"
        },
        {
          "upTo": "7811060",
          "rateNum": "3061437945300"
        },
        {
          "upTo": null,
          "rateNum": "2194993243800"
        }
      ],
      "invScotBands2026": [
        {
          "upTo": "1257000",
          "rateNum": "1163346419214"
        },
        {
          "upTo": "1546591",
          "rateNum": "1593625231800"
        },
        {
          "upTo": "2481799",
          "rateNum": "1615758915575"
        },
        {
          "upTo": "3485455",
          "rateNum": "1638516083400"
        },
        {
          "upTo": "3815855",
          "rateNum": "2326692838428"
        },
        {
          "upTo": "5200735",
          "rateNum": "2077404320025"
        },
        {
          "upTo": "6525735",
          "rateNum": "2194993243800"
        },
        {
          "upTo": "7292505",
          "rateNum": "3814250554800"
        },
        {
          "upTo": null,
          "rateNum": "2326692838428"
        }
      ],
      "invScotBands2025": [
        {
          "upTo": "1257000",
          "rateNum": "1163346419214"
        },
        {
          "upTo": "1463371",
          "rateNum": "1593625231800"
        },
        {
          "upTo": "2334139",
          "rateNum": "1615758915575"
        },
        {
          "upTo": "3482280",
          "rateNum": "1638516083400"
        },
        {
          "upTo": "3812680",
          "rateNum": "2326692838428"
        },
        {
          "upTo": "5197560",
          "rateNum": "2077404320025"
        },
        {
          "upTo": "6522560",
          "rateNum": "2194993243800"
        },
        {
          "upTo": "7289330",
          "rateNum": "3814250554800"
        },
        {
          "upTo": null,
          "rateNum": "2326692838428"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "is2025",
      "op": "logic.eq",
      "args": [
        "$in.taxYear",
        {
          "literal": "2025-26"
        }
      ]
    },
    {
      "id": "isScot",
      "op": "logic.eq",
      "args": [
        "$in.nation",
        {
          "literal": "scotland"
        }
      ]
    },
    {
      "id": "isDir5k",
      "op": "logic.eq",
      "args": [
        "$in.directorSalary",
        {
          "literal": "5000"
        }
      ]
    },
    {
      "id": "isCapAll",
      "op": "logic.eq",
      "args": [
        "$in.dividendCap",
        {
          "literal": "all"
        }
      ]
    },
    {
      "id": "isCapBasic",
      "op": "logic.eq",
      "args": [
        "$in.dividendCap",
        {
          "literal": "basic"
        }
      ]
    },
    {
      "id": "grossBilling",
      "op": "math.mul",
      "args": [
        "$in.dayRate",
        "$in.workingDays"
      ]
    },
    {
      "id": "rawMarginProd",
      "op": "math.mul",
      "args": [
        "$in.umbrellaMarginWeekly",
        "$in.workingDays"
      ]
    },
    {
      "id": "fullUmbrellaMargin",
      "op": "math.divRound",
      "args": [
        "$n.rawMarginProd",
        {
          "int": "5"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "umbrellaMargin",
      "op": "math.min",
      "args": [
        "$n.grossBilling",
        "$n.fullUmbrellaMargin"
      ]
    },
    {
      "id": "availableFundRaw",
      "op": "math.sub",
      "args": [
        "$n.grossBilling",
        "$n.umbrellaMargin"
      ]
    },
    {
      "id": "availableFund",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.availableFundRaw"
      ]
    },
    {
      "id": "activeLevyBps",
      "op": "logic.if",
      "args": [
        "$in.applyLevy",
        "$p.levyRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "inSalLevy",
      "op": "tier.progressive",
      "args": [
        "$n.availableFund",
        "$p.fundBandsLevy"
      ],
      "rateDenominator": "355971",
      "roundAt": "total"
    },
    {
      "id": "inSalNoLevy",
      "op": "tier.progressive",
      "args": [
        "$n.availableFund",
        "$p.fundBandsNoLevy"
      ],
      "rateDenominator": "355971",
      "roundAt": "total"
    },
    {
      "id": "insideGrossSalary",
      "op": "logic.if",
      "args": [
        "$in.applyLevy",
        "$n.inSalLevy",
        "$n.inSalNoLevy"
      ]
    },
    {
      "id": "inEmpNiDiff",
      "op": "math.sub",
      "args": [
        "$n.insideGrossSalary",
        "$p.niSecondaryThreshold"
      ]
    },
    {
      "id": "inEmpNiBase",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.inEmpNiDiff"
      ]
    },
    {
      "id": "insideEmployerNi",
      "op": "math.mulDivRound",
      "args": [
        "$n.inEmpNiBase",
        "$p.niEmployerRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "insideLevy",
      "op": "math.mulDivRound",
      "args": [
        "$n.insideGrossSalary",
        "$n.activeLevyBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "insideEmployerCosts",
      "op": "math.add",
      "args": [
        "$n.insideEmployerNi",
        "$n.insideLevy"
      ]
    },
    {
      "id": "inPARed",
      "op": "tier.progressive",
      "args": [
        "$n.insideGrossSalary",
        "$p.paReductionBands"
      ],
      "rateDenominator": 2,
      "roundAt": "total"
    },
    {
      "id": "insidePA",
      "op": "math.sub",
      "args": [
        "$p.paDefault",
        "$n.inPARed"
      ]
    },
    {
      "id": "inTaxRuk",
      "op": "tier.progressive",
      "args": [
        "$n.insideGrossSalary",
        "$p.rukGrossTaxBands"
      ],
      "rateDenominator": 20000,
      "roundAt": "total"
    },
    {
      "id": "inTaxScot26",
      "op": "tier.progressive",
      "args": [
        "$n.insideGrossSalary",
        "$p.scot26GrossTaxBands"
      ],
      "rateDenominator": 20000,
      "roundAt": "total"
    },
    {
      "id": "inTaxScot25",
      "op": "tier.progressive",
      "args": [
        "$n.insideGrossSalary",
        "$p.scot25GrossTaxBands"
      ],
      "rateDenominator": 20000,
      "roundAt": "total"
    },
    {
      "id": "inTaxScot",
      "op": "logic.if",
      "args": [
        "$n.is2025",
        "$n.inTaxScot25",
        "$n.inTaxScot26"
      ]
    },
    {
      "id": "insideIncomeTax",
      "op": "logic.if",
      "args": [
        "$n.isScot",
        "$n.inTaxScot",
        "$n.inTaxRuk"
      ]
    },
    {
      "id": "insideEmployeeNi",
      "op": "tier.progressive",
      "args": [
        "$n.insideGrossSalary",
        "$p.empNiBands"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "insidePersonalTaxes",
      "op": "math.add",
      "args": [
        "$n.insideIncomeTax",
        "$n.insideEmployeeNi"
      ]
    },
    {
      "id": "inNetRaw",
      "op": "math.sub",
      "args": [
        "$n.insideGrossSalary",
        "$n.insidePersonalTaxes"
      ]
    },
    {
      "id": "insideNetTakeHome",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.inNetRaw"
      ]
    },
    {
      "id": "inTotalCostRaw",
      "op": "math.sub",
      "args": [
        "$n.grossBilling",
        "$n.insideNetTakeHome"
      ]
    },
    {
      "id": "insideTotalCost",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.inTotalCostRaw"
      ]
    },
    {
      "id": "insideNetDaily",
      "op": "math.divRound",
      "args": [
        "$n.insideNetTakeHome",
        "$in.workingDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "insideNetMonthly",
      "op": "math.divRound",
      "args": [
        "$n.insideNetTakeHome",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "outExpenses",
      "op": "math.min",
      "args": [
        "$n.grossBilling",
        "$in.ltdExpensesAnnual"
      ]
    },
    {
      "id": "outPostExpRaw",
      "op": "math.sub",
      "args": [
        "$n.grossBilling",
        "$in.ltdExpensesAnnual"
      ]
    },
    {
      "id": "outPostExpense",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.outPostExpRaw"
      ]
    },
    {
      "id": "dirSal5k",
      "op": "tier.progressive",
      "args": [
        "$n.outPostExpense",
        "$p.dirSalBands5k"
      ],
      "rateDenominator": 11500,
      "roundAt": "total"
    },
    {
      "id": "dirSal12EA",
      "op": "tier.progressive",
      "args": [
        "$n.outPostExpense",
        "$p.dirSalBands12570EA"
      ],
      "rateDenominator": 11500,
      "roundAt": "total"
    },
    {
      "id": "dirSal12NoEA",
      "op": "tier.progressive",
      "args": [
        "$n.outPostExpense",
        "$p.dirSalBands12570NoEA"
      ],
      "rateDenominator": 11500,
      "roundAt": "total"
    },
    {
      "id": "dirSal12",
      "op": "logic.if",
      "args": [
        "$in.employmentAllowance",
        "$n.dirSal12EA",
        "$n.dirSal12NoEA"
      ]
    },
    {
      "id": "outDirectorSalary",
      "op": "logic.if",
      "args": [
        "$n.isDir5k",
        "$n.dirSal5k",
        "$n.dirSal12"
      ]
    },
    {
      "id": "outDirNiDiff",
      "op": "math.sub",
      "args": [
        "$n.outDirectorSalary",
        "$p.niSecondaryThreshold"
      ]
    },
    {
      "id": "outDirNiBase",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.outDirNiDiff"
      ]
    },
    {
      "id": "outDirNiRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.outDirNiBase",
        "$p.niEmployerRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "outEmployerNiSalary",
      "op": "logic.if",
      "args": [
        "$in.employmentAllowance",
        {
          "int": "0"
        },
        "$n.outDirNiRaw"
      ]
    },
    {
      "id": "profit5k",
      "op": "tier.progressive",
      "args": [
        "$n.outPostExpense",
        "$p.profitBandsDir5kOrNoNi5k"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "profit12EA",
      "op": "tier.progressive",
      "args": [
        "$n.outPostExpense",
        "$p.profitBandsDir12570EA"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "profit12NoEA",
      "op": "tier.progressive",
      "args": [
        "$n.outPostExpense",
        "$p.profitBandsDir12570NoEA"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "profit12",
      "op": "logic.if",
      "args": [
        "$in.employmentAllowance",
        "$n.profit12EA",
        "$n.profit12NoEA"
      ]
    },
    {
      "id": "outCompanyProfit",
      "op": "logic.if",
      "args": [
        "$n.isDir5k",
        "$n.profit5k",
        "$n.profit12"
      ]
    },
    {
      "id": "outCorpTax",
      "op": "tier.progressive",
      "args": [
        "$n.outCompanyProfit",
        "$p.corpTaxBands"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "outDistributable",
      "op": "tier.progressive",
      "args": [
        "$n.outCompanyProfit",
        "$p.corpDistBands"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "capBasicRaw",
      "op": "math.sub",
      "args": [
        "$p.niUpperLimit",
        "$n.outDirectorSalary"
      ]
    },
    {
      "id": "capBasicLimit",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.capBasicRaw"
      ]
    },
    {
      "id": "cap100kRaw",
      "op": "math.sub",
      "args": [
        "$p.taperStart",
        "$n.outDirectorSalary"
      ]
    },
    {
      "id": "cap100kLimit",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.cap100kRaw"
      ]
    },
    {
      "id": "capActiveLimit",
      "op": "logic.if",
      "args": [
        "$n.isCapBasic",
        "$n.capBasicLimit",
        "$n.cap100kLimit"
      ]
    },
    {
      "id": "divCapped",
      "op": "math.min",
      "args": [
        "$n.outDistributable",
        "$n.capActiveLimit"
      ]
    },
    {
      "id": "outDividendsDrawn",
      "op": "logic.if",
      "args": [
        "$n.isCapAll",
        "$n.outDistributable",
        "$n.divCapped"
      ]
    },
    {
      "id": "outRetainedRaw",
      "op": "math.sub",
      "args": [
        "$n.outDistributable",
        "$n.outDividendsDrawn"
      ]
    },
    {
      "id": "outRetainedProfit",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.outRetainedRaw"
      ]
    },
    {
      "id": "outTotalPersonalIncome",
      "op": "math.add",
      "args": [
        "$n.outDirectorSalary",
        "$n.outDividendsDrawn"
      ]
    },
    {
      "id": "outPARed",
      "op": "tier.progressive",
      "args": [
        "$n.outTotalPersonalIncome",
        "$p.paReductionBands"
      ],
      "rateDenominator": 2,
      "roundAt": "total"
    },
    {
      "id": "outPA",
      "op": "math.sub",
      "args": [
        "$p.paDefault",
        "$n.outPARed"
      ]
    },
    {
      "id": "outDivEnd",
      "op": "tier.progressive",
      "args": [
        "$n.outTotalPersonalIncome",
        "$p.totalTaxableBands"
      ],
      "rateDenominator": 2,
      "roundAt": "total"
    },
    {
      "id": "outNonDivRaw",
      "op": "math.sub",
      "args": [
        "$n.outDirectorSalary",
        "$n.outPA"
      ]
    },
    {
      "id": "outNonDivTaxable",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.outNonDivRaw"
      ]
    },
    {
      "id": "outDivStartCand",
      "op": "math.add",
      "args": [
        "$n.outNonDivTaxable",
        "$p.divAllowance"
      ]
    },
    {
      "id": "outDivTaxStart",
      "op": "math.min",
      "args": [
        "$n.outDivEnd",
        "$n.outDivStartCand"
      ]
    },
    {
      "id": "outTaxRuk",
      "op": "tier.progressive",
      "args": [
        "$n.outNonDivTaxable",
        "$p.rukBands"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "outTaxScot26",
      "op": "tier.progressive",
      "args": [
        "$n.outNonDivTaxable",
        "$p.scotBands2026"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "outTaxScot25",
      "op": "tier.progressive",
      "args": [
        "$n.outNonDivTaxable",
        "$p.scotBands2025"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "outTaxScot",
      "op": "logic.if",
      "args": [
        "$n.is2025",
        "$n.outTaxScot25",
        "$n.outTaxScot26"
      ]
    },
    {
      "id": "outIncomeTaxSalary",
      "op": "logic.if",
      "args": [
        "$n.isScot",
        "$n.outTaxScot",
        "$n.outTaxRuk"
      ]
    },
    {
      "id": "outEmployeeNiSalary",
      "op": "tier.progressive",
      "args": [
        "$n.outDirectorSalary",
        "$p.empNiBands"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "divEnd26",
      "op": "tier.progressive",
      "args": [
        "$n.outDivEnd",
        "$p.divBands2026"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "divStart26",
      "op": "tier.progressive",
      "args": [
        "$n.outDivTaxStart",
        "$p.divBands2026"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "divDiff26",
      "op": "math.sub",
      "args": [
        "$n.divEnd26",
        "$n.divStart26"
      ]
    },
    {
      "id": "divEnd25",
      "op": "tier.progressive",
      "args": [
        "$n.outDivEnd",
        "$p.divBands2025"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "divStart25",
      "op": "tier.progressive",
      "args": [
        "$n.outDivTaxStart",
        "$p.divBands2025"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "divDiff25",
      "op": "math.sub",
      "args": [
        "$n.divEnd25",
        "$n.divStart25"
      ]
    },
    {
      "id": "divDiffActive",
      "op": "logic.if",
      "args": [
        "$n.is2025",
        "$n.divDiff25",
        "$n.divDiff26"
      ]
    },
    {
      "id": "outDividendTax",
      "op": "math.divRound",
      "args": [
        "$n.divDiffActive",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "outTaxSub1",
      "op": "math.add",
      "args": [
        "$n.outIncomeTaxSalary",
        "$n.outEmployeeNiSalary"
      ]
    },
    {
      "id": "outTotalPersonalTax",
      "op": "math.add",
      "args": [
        "$n.outTaxSub1",
        "$n.outDividendTax"
      ]
    },
    {
      "id": "outNetTakeHome",
      "op": "math.sub",
      "args": [
        "$n.outTotalPersonalIncome",
        "$n.outTotalPersonalTax"
      ]
    },
    {
      "id": "outTotalCostRaw",
      "op": "math.sub",
      "args": [
        "$n.grossBilling",
        "$n.outNetTakeHome"
      ]
    },
    {
      "id": "outTotalCost",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.outTotalCostRaw"
      ]
    },
    {
      "id": "outNetDaily",
      "op": "math.divRound",
      "args": [
        "$n.outNetTakeHome",
        "$in.workingDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "outNetMonthly",
      "op": "math.divRound",
      "args": [
        "$n.outNetTakeHome",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "modeComparison",
      "op": "compare.cost",
      "args": [
        "$n.insideTotalCost",
        "$n.outTotalCost"
      ],
      "planIds": [
        "inside",
        "outside"
      ]
    },
    {
      "id": "diffAnnual",
      "op": "math.sub",
      "args": [
        "$n.outNetTakeHome",
        "$n.insideNetTakeHome"
      ]
    },
    {
      "id": "diffDaily",
      "op": "math.sub",
      "args": [
        "$n.outNetDaily",
        "$n.insideNetDaily"
      ]
    },
    {
      "id": "negDiffAnnual",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.diffAnnual"
      ]
    },
    {
      "id": "absDiffAnnual",
      "op": "math.max",
      "args": [
        "$n.diffAnnual",
        "$n.negDiffAnnual"
      ]
    },
    {
      "id": "isEqualMode",
      "op": "logic.lt",
      "args": [
        "$n.absDiffAnnual",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "isOutsideBetter",
      "op": "logic.gt",
      "args": [
        "$n.diffAnnual",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nonEqualMode",
      "op": "logic.if",
      "args": [
        "$n.isOutsideBetter",
        {
          "literal": "outside"
        },
        {
          "literal": "inside"
        }
      ]
    },
    {
      "id": "betterMode",
      "op": "logic.if",
      "args": [
        "$n.isEqualMode",
        {
          "literal": "equal"
        },
        "$n.nonEqualMode"
      ]
    },
    {
      "id": "eqSalRuk",
      "op": "tier.progressive",
      "args": [
        "$n.outNetTakeHome",
        "$p.invRukBands"
      ],
      "rateDenominator": "1163346419214",
      "roundAt": "total"
    },
    {
      "id": "eqSalScot26",
      "op": "tier.progressive",
      "args": [
        "$n.outNetTakeHome",
        "$p.invScotBands2026"
      ],
      "rateDenominator": "1163346419214",
      "roundAt": "total"
    },
    {
      "id": "eqSalScot25",
      "op": "tier.progressive",
      "args": [
        "$n.outNetTakeHome",
        "$p.invScotBands2025"
      ],
      "rateDenominator": "1163346419214",
      "roundAt": "total"
    },
    {
      "id": "eqSalScot",
      "op": "logic.if",
      "args": [
        "$n.is2025",
        "$n.eqSalScot25",
        "$n.eqSalScot26"
      ]
    },
    {
      "id": "eqGrossSal",
      "op": "logic.if",
      "args": [
        "$n.isScot",
        "$n.eqSalScot",
        "$n.eqSalRuk"
      ]
    },
    {
      "id": "eqFundLevy",
      "op": "tier.progressive",
      "args": [
        "$n.eqGrossSal",
        "$p.salToFundLevy"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "eqFundNoLevy",
      "op": "tier.progressive",
      "args": [
        "$n.eqGrossSal",
        "$p.salToFundNoLevy"
      ],
      "rateDenominator": 10000,
      "roundAt": "total"
    },
    {
      "id": "eqAvailFund",
      "op": "logic.if",
      "args": [
        "$in.applyLevy",
        "$n.eqFundLevy",
        "$n.eqFundNoLevy"
      ]
    },
    {
      "id": "eqGrossBillingPos",
      "op": "math.add",
      "args": [
        "$n.eqAvailFund",
        "$n.fullUmbrellaMargin"
      ]
    },
    {
      "id": "eqHasTarget",
      "op": "logic.gt",
      "args": [
        "$n.outNetTakeHome",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "equivInsideAnnual",
      "op": "logic.if",
      "args": [
        "$n.eqHasTarget",
        "$n.eqGrossBillingPos",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "equivInsideDayRate",
      "op": "math.divRound",
      "args": [
        "$n.equivInsideAnnual",
        "$in.workingDays"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "grossBilling",
      "ref": "$n.grossBilling",
      "type": "money"
    },
    {
      "id": "insideUmbrellaMargin",
      "ref": "$n.umbrellaMargin",
      "type": "money"
    },
    {
      "id": "insideEmployerNi",
      "ref": "$n.insideEmployerNi",
      "type": "money"
    },
    {
      "id": "insideLevy",
      "ref": "$n.insideLevy",
      "type": "money"
    },
    {
      "id": "insideEmployerCosts",
      "ref": "$n.insideEmployerCosts",
      "type": "money"
    },
    {
      "id": "insideGrossSalary",
      "ref": "$n.insideGrossSalary",
      "type": "money"
    },
    {
      "id": "insidePA",
      "ref": "$n.insidePA",
      "type": "money"
    },
    {
      "id": "insideIncomeTax",
      "ref": "$n.insideIncomeTax",
      "type": "money"
    },
    {
      "id": "insideEmployeeNi",
      "ref": "$n.insideEmployeeNi",
      "type": "money"
    },
    {
      "id": "insidePersonalTaxes",
      "ref": "$n.insidePersonalTaxes",
      "type": "money"
    },
    {
      "id": "insideNetTakeHome",
      "ref": "$n.insideNetTakeHome",
      "type": "money"
    },
    {
      "id": "insideTotalCost",
      "ref": "$n.insideTotalCost",
      "type": "money"
    },
    {
      "id": "insideNetDaily",
      "ref": "$n.insideNetDaily",
      "type": "money"
    },
    {
      "id": "insideNetMonthly",
      "ref": "$n.insideNetMonthly",
      "type": "money"
    },
    {
      "id": "outsideExpenses",
      "ref": "$n.outExpenses",
      "type": "money"
    },
    {
      "id": "outsideDirectorSalary",
      "ref": "$n.outDirectorSalary",
      "type": "money"
    },
    {
      "id": "outsideEmployerNiSalary",
      "ref": "$n.outEmployerNiSalary",
      "type": "money"
    },
    {
      "id": "outsideCompanyProfit",
      "ref": "$n.outCompanyProfit",
      "type": "money"
    },
    {
      "id": "outsideCorpTax",
      "ref": "$n.outCorpTax",
      "type": "money"
    },
    {
      "id": "outsideDistributableProfit",
      "ref": "$n.outDistributable",
      "type": "money"
    },
    {
      "id": "outsideDividendsDrawn",
      "ref": "$n.outDividendsDrawn",
      "type": "money"
    },
    {
      "id": "outsideRetainedProfit",
      "ref": "$n.outRetainedProfit",
      "type": "money"
    },
    {
      "id": "outsideTotalPersonalIncome",
      "ref": "$n.outTotalPersonalIncome",
      "type": "money"
    },
    {
      "id": "outsidePA",
      "ref": "$n.outPA",
      "type": "money"
    },
    {
      "id": "outsideIncomeTaxSalary",
      "ref": "$n.outIncomeTaxSalary",
      "type": "money"
    },
    {
      "id": "outsideEmployeeNiSalary",
      "ref": "$n.outEmployeeNiSalary",
      "type": "money"
    },
    {
      "id": "outsideDividendTax",
      "ref": "$n.outDividendTax",
      "type": "money"
    },
    {
      "id": "outsideTotalPersonalTax",
      "ref": "$n.outTotalPersonalTax",
      "type": "money"
    },
    {
      "id": "outsideNetTakeHome",
      "ref": "$n.outNetTakeHome",
      "type": "money"
    },
    {
      "id": "outsideTotalCost",
      "ref": "$n.outTotalCost",
      "type": "money"
    },
    {
      "id": "outsideNetDaily",
      "ref": "$n.outNetDaily",
      "type": "money"
    },
    {
      "id": "outsideNetMonthly",
      "ref": "$n.outNetMonthly",
      "type": "money"
    },
    {
      "id": "diffAnnual",
      "ref": "$n.diffAnnual",
      "type": "money"
    },
    {
      "id": "diffDaily",
      "ref": "$n.diffDaily",
      "type": "money"
    },
    {
      "id": "betterMode",
      "ref": "$n.betterMode",
      "type": "string"
    },
    {
      "id": "modeComparison",
      "ref": "$n.modeComparison",
      "type": "comparison"
    },
    {
      "id": "equivInsideAnnual",
      "ref": "$n.equivInsideAnnual",
      "type": "money"
    },
    {
      "id": "equivInsideDayRate",
      "ref": "$n.equivInsideDayRate",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "insideNetDaily",
          "outsideNetDaily",
          "equivInsideDayRate",
          "diffDaily"
        ]
      },
      {
        "type": "compare",
        "refs": [
          "modeComparison"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "UK-IR35-LAW-SPOT1-SAL-50000",
      "UK-IR35-LAW-SPOT2-DIR-12570",
      "UK-IR35-LAW-SPOT3-SAL-60270",
      "UK-IR35-LAW-SPOT4-DIV-BASIC-37700",
      "UK-IR35-LAW-SPOT5-DIV-HIGHER-10000",
      "UK-IR35-DEFAULT-550-220-RUK-2026",
      "UK-IR35-SCOTLAND-550-220-2026",
      "UK-IR35-RUK-550-220-2025",
      "UK-IR35-SCOTLAND-550-220-2025",
      "UK-IR35-BELOW-5K-THRESHOLD",
      "UK-IR35-CORP-MAIN-ABOVE-250K",
      "UK-IR35-DIR-5000-ZERO-ENIC",
      "UK-IR35-EMPLOYMENT-ALLOWANCE",
      "UK-IR35-DIV-CAP-100K",
      "UK-IR35-INSIDE-WINS-HIGH-LTD-EXP",
      "UK-IR35-MARGIN-CAPS-AT-GROSS",
      "UK-IR35-LTD-EXP-EXCEEDS-GROSS"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
