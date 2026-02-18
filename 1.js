"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trimAndUpper = exports.capitalizeFirst = void 0;
exports.createUser = createUser;
exports.createBook = createBook;
exports.calculateArea = calculateArea;
exports.getStatusColor = getStatusColor;
exports.getFirstElement = getFirstElement;
exports.findById = findById;
function createUser(id, name, email, isActive = true) {
    return { id, name, email, isActive };
}
function createBook(book) {
    return book;
}
function calculateArea(shape, value) {
    if (shape === 'circle') {
        return Math.PI * value * value;
    }
    else {
        return value * value;
    }
}
function getStatusColor(status) {
    switch (status) {
        case 'active': return 'green';
        case 'inactive': return 'gray';
        case 'new': return 'blue';
        default: return 'black';
    }
}
const capitalizeFirst = (str, uppercase = false) => {
    let result = str.charAt(0).toUpperCase() + str.slice(1);
    return uppercase ? result.toUpperCase() : result;
};
exports.capitalizeFirst = capitalizeFirst;
const trimAndUpper = (str, uppercase = false) => {
    let result = str.trim();
    return uppercase ? result.toUpperCase() : result;
};
exports.trimAndUpper = trimAndUpper;
// 6. getFirstElement
function getFirstElement(arr) {
    return arr.length > 0 ? arr[0] : undefined;
}
function findById(items, id) {
    return items.find(item => item.id === id);
}
