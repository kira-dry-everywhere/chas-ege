'use strict';
// Тест: CanvasRenderingContext2D.prototype.strokeEqualSegments из lib/canvas.js.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): метод висит на прототипе контекста.
// Штрихи рисует strokeInMiddleOfSegment, поэтому здесь он подменён записывающей заглушкой:
// проверяется, какие отрезки и с каким числом штрихов в него попадают.

module.exports = function registerStrokeEqualSegmentsTests(QUnit) {
	QUnit.module('Canvas: strokeEqualSegments (lib/canvas.js)');

	function strokeCalls(groups, length) {
		var calls = [];
		var ctx = {
			strokeInMiddleOfSegment: function (x1, y1, x2, y2, len, quantity) {
				calls.push([x1, y1, x2, y2, len, quantity]);
			},
		};
		CanvasRenderingContext2D.prototype.strokeEqualSegments.call(ctx, groups, length);
		return calls;
	}

	// равнобедренный треугольник: A, B - основание, C - вершина, M - середина AB
	var A = { x: 0, y: 0 }, B = { x: 10, y: 0 }, C = { x: 5, y: 4 }, M = { x: 5, y: 0 };
	var groups = [
		[[A, M], [M, B]],
		[[A, C], [C, B]],
	];

	QUnit.test('strokeEqualSegments определён на прототипе контекста', function (assert) {
		assert.strictEqual(typeof CanvasRenderingContext2D.prototype.strokeEqualSegments, 'function', 'метод на прототипе');
	});

	QUnit.test('первая группа - один штрих, вторая - два; длина по умолчанию 7', function (assert) {
		assert.deepEqual(strokeCalls(groups), [
			[0, 0, 5, 0, 7, 1],
			[5, 0, 10, 0, 7, 1],
			[0, 0, 5, 4, 7, 2],
			[5, 4, 10, 0, 7, 2],
		], 'отрезки в порядке групп, число штрихов = номер группы + 1');
	});

	QUnit.test('явная длина штриха передаётся как есть, третья группа получает три штриха', function (assert) {
		assert.deepEqual(strokeCalls([[[A, M]], [[A, C]], [[C, B]]], 10), [
			[0, 0, 5, 0, 10, 1],
			[0, 0, 5, 4, 10, 2],
			[5, 4, 10, 0, 10, 3],
		], 'длина 10 и номера групп 1, 2, 3');
	});

	QUnit.test('пустой список групп и пустая группа ничего не рисуют', function (assert) {
		assert.deepEqual(strokeCalls([]), [], 'нет групп - нет штрихов');
		assert.deepEqual(strokeCalls([[], [[A, M]]]), [[0, 0, 5, 0, 7, 2]],
			'пустая группа учитывается в нумерации, но ничего не рисует');
	});
};
