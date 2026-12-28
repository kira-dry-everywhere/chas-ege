'use strict';
// Тест: getMinMaxPreference из lib/func.js — режим максимум/минимум и флаги запрета.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

function withNabor(preferences, fn) {
    const savedNabor = global.nabor;
    global.nabor = { preferences: preferences };
    try {
        return fn();
    } finally {
        if (savedNabor === undefined) {
            delete global.nabor;
        } else {
            global.nabor = savedNabor;
        }
    }
}

module.exports = function (QUnit) {
    QUnit.module('func: getMinMaxPreference — максимум/минимум и флаги запрета (lib/func.js)');

    QUnit.test('предпочтение maximum: спрашиваем максимум, минимум запрещён', function (assert) {
        withNabor({ unitTestMinMax: ['maximum'] }, function () {
            const r = getMinMaxPreference('unitTestMinMax');
            assert.deepEqual(r.preference, ['maximum', 'minimum'], 'массив preference для задания');
            assert.strictEqual(r.forbidMinY, true, 'forbidMinY');
            assert.strictEqual(r.forbidMaxY, false, 'forbidMaxY');
        });
    });

    QUnit.test('предпочтение minimum: спрашиваем минимум, максимум запрещён', function (assert) {
        withNabor({ unitTestMinMax: ['minimum'] }, function () {
            const r = getMinMaxPreference('unitTestMinMax');
            assert.strictEqual(r.forbidMinY, false, 'forbidMinY');
            assert.strictEqual(r.forbidMaxY, true, 'forbidMaxY');
        });
    });

    QUnit.test('без настройки: ровно один запрет, оба режима встречаются', function (assert) {
        withNabor({}, function () {
            let ok = true;
            let seen = { max: false, min: false };
            for (let i = 0; i < 100; i++) {
                const r = getMinMaxPreference('unitTestMinMaxNoSetting');
                if (typeof r.forbidMinY !== 'boolean' || typeof r.forbidMaxY !== 'boolean') ok = false;
                if (r.forbidMinY === r.forbidMaxY) ok = false;
                if (r.forbidMinY) seen.max = true;
                if (r.forbidMaxY) seen.min = true;
            }
            assert.ok(ok, 'флаги логические и запрещают ровно один из экстремумов');
            assert.ok(seen.max && seen.min, 'без настройки выпадают оба режима');
        });
    });

    QUnit.test('совпадает с прежней шаблонной записью [1 - rand, rand]', function (assert) {
        ['maximum', 'minimum'].forEach(function (mode) {
            withNabor({ unitTestMinMax: [mode] }, function () {
                const preference = ['maximum', 'minimum'];
                const rand = getSelectedPreferenceFromList('unitTestMinMax', preference);
                const [forbidMinY, forbidMaxY] = [1 - rand, rand].map(Boolean);
                const r = getMinMaxPreference('unitTestMinMax');
                assert.strictEqual(r.forbidMinY, forbidMinY, mode + ': forbidMinY как в шаблоне');
                assert.strictEqual(r.forbidMaxY, forbidMaxY, mode + ': forbidMaxY как в шаблоне');
                assert.deepEqual(r.preference, preference, mode + ': тот же массив preference');
            });
        });
    });

    QUnit.test('key не строка — ошибка, как у getSelectedPreferenceFromList', function (assert) {
        withNabor({}, function () {
            assert.throws(function () { getMinMaxPreference(26717); }, TypeError, 'номер шаблона передают строкой');
        });
    });
};
