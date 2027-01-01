'use strict';
// Тест: isAnyPreferenceSelected.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
	QUnit.module('func: isAnyPreferenceSelected (lib/func.js)');

	QUnit.test('isAnyPreferenceSelected: нет настройки — false', function (assert) {
		const savedNabor = global.nabor;
		global.nabor = { preferences: {} };
		try {
			assert.strictEqual(isAnyPreferenceSelected('unitTestNone', ['equal', 'more']), false, 'пустые настройки');
		} finally {
			if (savedNabor === undefined) { delete global.nabor; } else { global.nabor = savedNabor; }
		}
	});

	QUnit.test('isAnyPreferenceSelected: выбрано одно из списка — true', function (assert) {
		const savedNabor = global.nabor;
		try {
			global.nabor = { preferences: { 'unitTestSome': ['more'] } };
			assert.strictEqual(isAnyPreferenceSelected('unitTestSome', ['equal', 'more', 'less']), true, 'совпало одно имя');
			assert.strictEqual(isAnyPreferenceSelected('unitTestSome', ['equal', 'less']), false, 'выбранное имя вне списка');
			assert.strictEqual(isAnyPreferenceSelected('unitTestOther', ['more']), false, 'другой ключ не затронут');
		} finally {
			if (savedNabor === undefined) { delete global.nabor; } else { global.nabor = savedNabor; }
		}
	});

	QUnit.test('isAnyPreferenceSelected: пустой список имён — false', function (assert) {
		const savedNabor = global.nabor;
		try {
			global.nabor = { preferences: { 'unitTestEmpty': ['more'] } };
			assert.strictEqual(isAnyPreferenceSelected('unitTestEmpty', []), false, 'нечего искать');
		} finally {
			if (savedNabor === undefined) { delete global.nabor; } else { global.nabor = savedNabor; }
		}
	});

	QUnit.test('isAnyPreferenceSelected: валидация аргументов', function (assert) {
		const savedNabor = global.nabor;
		global.nabor = { preferences: {} };
		try {
			assert.throws(() => isAnyPreferenceSelected(1, ['a']), TypeError, 'key не строка');
			assert.throws(() => isAnyPreferenceSelected('k', 'a'), TypeError, 'имена не массив');
		} finally {
			if (savedNabor === undefined) { delete global.nabor; } else { global.nabor = savedNabor; }
		}
	});
};
