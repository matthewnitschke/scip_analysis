void fn() {
  fn2();
  fn3();
}

void fn2() {
  fn3();
}

void fn3() {

}

void separate() {
  fn3();
}