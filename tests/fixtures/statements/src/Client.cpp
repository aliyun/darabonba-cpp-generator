#include <darabonba/Core.hpp>
#include <darabonba/test.hpp>
#include <map>
#include <future>
#include <memory>
#include <functional>
#include <exception>
using namespace std;
using json = nlohmann::json;
namespace Darabonba
{

Darabonba::Client::Client(){
}


void Client::hello() {
Darabonba::RuntimeOptions runtime_(json({}));

  Darabonba::Http::Request request_ = Darabonba::Http::Request();
  request_.setMethod("GET");
  request_.setPathname("/");
  request_.setHeaders(json({
    {"host" , "www.test.com"}
  }).get<map<string, string>>());
  if (true) {
    request_.getHeaders()["host"] = "www.test2.com";
  }

  auto futureResp_ = Darabonba::Core::doAction(request_, runtime_);
  shared_ptr<Darabonba::Http::MCurlResponse> response_ = futureResp_.get();

  if (true) {
    throw new Darabonba::UnretryableError();
  } else {
    true;
  }

  Client::helloIf();
  !false;
  string a = "";
  a = "string";
  return ;
}

std::future<void> Client::helloCallable() {
  auto task = std::make_shared<std::packaged_task<void()>>(
    [this]() {
      this->hello();
    }
  );
  std::async(std::launch::async, [task]() { (*task)(); });
  return task->get_future();
}

void Client::helloAsync(HelloAsyncHandler handler) {
  std::async(std::launch::async, [this, handler = std::move(handler)]() {
    std::exception_ptr _asyncExceptionPtr = nullptr;
    try {
      this->hello();
    } catch (...) {
      _asyncExceptionPtr = std::current_exception();
    }
    handler(_asyncExceptionPtr);
  });
}

void Client::helloIf() {
  if (true) {
  }

  if (true) {
  } else if (true) {
  } else {
  }

}

void Client::helloThrow() {
  throw   Darabonba::Exception({});
}

void Client::helloForBreak() {
  for (Darabonba::Json item : vector<Darabonba::Json>()) {
    break;
  }
}

void Client::helloWhile() {

  while (true) {
    break;
  }
}

void Client::helloDeclare() {
  string hello = "world";
  string helloNull = "";
  hello = "\"hehe\":\"\"";
}
} // namespace Darabonba