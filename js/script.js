function first() {}

first.prototype.hello = function () {
  console.log("Привет, я метод родителя");
};

function second() {}

second.prototype = Object.create(first.prototype);

second.prototype.constructor = second;

second.prototype.hello = function () {
  first.prototype.hello.call(this);
  console.log("А я, наследуемый метод");
};

const object = new second();
object.hello();
