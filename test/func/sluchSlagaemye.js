'use strict';
// Тест: sluchSlagaemye из lib/func.js.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sluchSlagaemye и sl — глобальные.

module.exports = function registerSluchSlagaemyeTests(QUnit) {
	QUnit.module('func: sluchSlagaemye (lib/func.js)');

	// Инварианты за 2000 вызовов: один assert на весь прогон, а не по assert на вызов
	function checkParts(assert, total, n, min, max, minLast, label) {
		var emin = min === undefined ? 1 : min;
		var emax = max === undefined ? total : max;
		var eminLast = minLast === undefined ? emin : minLast;
		var bad = null;
		var remainders = {};
		for (var i = 0; i < 2000 && !bad; i++) {
			var p = sluchSlagaemye(total, n, min, max, minLast);
			var sum = p.reduce(function (a, b) { return a + b; }, 0);
			if (p.length !== n || sum !== total)
				bad = 'длина или сумма: ' + JSON.stringify(p);
			for (var j = 0; j < n - 1 && !bad; j++)
				if (!Number.isInteger(p[j]) || p[j] < emin || p[j] > emax)
					bad = 'слагаемое ' + j + ': ' + JSON.stringify(p);
			if (!bad && (!Number.isInteger(p[n - 1]) || p[n - 1] < eminLast))
				bad = 'остаток: ' + JSON.stringify(p);
			remainders[p[n - 1]] = true;
		}
		assert.ok(!bad, label + (bad ? ' — нарушено: ' + bad : ''));
		return Object.keys(remainders).map(Number);
	}

	QUnit.test('sluchSlagaemye: сумма равна total, первые n-1 в [min, max], остаток не меньше minLast', function (assert) {
		checkParts(assert, 20, 3, 2, 10, 1, 'sluchSlagaemye(20, 3, 2, 10, 1) — как zdn/mat2014/B6/7.js');
		checkParts(assert, 125, 3, 2, 62, 1, 'sluchSlagaemye(125, 3, 2, 62, 1) — нечётный total');
		checkParts(assert, 30, 4, 2, 10, 2, 'sluchSlagaemye(30, 4, 2, 10, 2) — четыре слагаемых');
		checkParts(assert, 5, 3, 2, 4, 1, 'sluchSlagaemye(5, 3, 2, 4, 1) — минимальный total');
	});

	QUnit.test('sluchSlagaemye: умолчания min=1, max=total, minLast=min', function (assert) {
		checkParts(assert, 10, 3, undefined, undefined, undefined, 'sluchSlagaemye(10, 3) — все слагаемые ≥ 1');
		checkParts(assert, 12, 3, 3, undefined, undefined, 'sluchSlagaemye(12, 3, 3) — minLast=min: все ≥ 3');
	});

	QUnit.test('sluchSlagaemye: остаток не ограничен max и бывает разным', function (assert) {
		var remainders = checkParts(assert, 20, 3, 2, 10, 1, 'sluchSlagaemye(20, 3, 2, 10, 1)');
		assert.ok(remainders.length > 3, 'остаток принимает много значений: ' + remainders.length);
		assert.ok(remainders.some(function (r) { return r > 10; }), 'остаток бывает больше max=10 (до 16)');
		assert.ok(remainders.every(function (r) { return r >= 1 && r <= 16; }), 'остаток в [1, 16]');
	});

	QUnit.test('sluchSlagaemye совпадает с последовательностью sl из zdn/mat2014/B6/7.js', function (assert) {
		var originalRandom = Math.random;
		try {
			[20, 25, 40, 80, 100, 125].forEach(function (total) {
				var half = Math.floor(total / 2);
				for (var i = 0; i < 50; i++) {
					var seed = 'B6/7 ' + total + ' ' + i;
					Math.random = require('seedrandom')(seed);
					var first = sl(2, half);
					var second = sl(2, Math.min(half, total - first - 1));
					Math.random = require('seedrandom')(seed);
					assert.deepEqual(sluchSlagaemye(total, 3, 2, half, 1), [first, second, total - first - second],
						'total=' + total + ': те же вызовы sl с теми же границами');
				}
			});
		} finally {
			Math.random = originalRandom;
		}
	});

	QUnit.test('sluchSlagaemye: невозможные параметры — Error', function (assert) {
		assert.throws(function () { sluchSlagaemye(10, 1); }, /n должно быть целым/, 'n=1');
		assert.throws(function () { sluchSlagaemye(10, 2.5); }, /n должно быть целым/, 'n дробное');
		assert.throws(function () { sluchSlagaemye(10, 3, 5, 4); }, /min больше max/, 'min > max');
		assert.throws(function () { sluchSlagaemye(5, 3, 2, 4, 2); }, /total меньше суммы минимумов/, '2+2+2 > 5');
	});
};
