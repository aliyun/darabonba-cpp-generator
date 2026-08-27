#include <darabonba/Core.hpp>
#include <darabonba/test.hpp>
#include <map>
#include <darabonba/policy/Retry.hpp>
#include <darabonba/Runtime.hpp>
#include <darabonba/Exception.hpp>
#include <future>
#include <memory>
#include <functional>
#include <exception>
using namespace std;
using json = nlohmann::json;
using namespace Darabonba::Models;
namespace Darabonba
{

/**
  Init Func
*/
Darabonba::Client::Client(){
  // string declate comment
  string str = "sss";
  // new model instance comment
  Test1 modelInstance = Test1(json({
    {"test" , "test"},
    //test declare back comment
    {"test2" , "test2"}
  }).get<map<string, string>>());
  vector<Darabonba::Json> array = vector<Darabonba::Json>()
    // array string comment
    .push_back("string")
    // array number comment
    .push_back(300);
}


void Client::testAPI() {
  Darabonba::RuntimeOptions runtime_(json({
    }));

  std::exception_ptr _lastExceptionPtr;
  int _retriesAttempted = 0;
  Darabonba::Policy::RetryPolicyContext _context = json({
    {"retriesAttempted" , _retriesAttempted}
  });
  while (Darabonba::allowRetry(runtime_.getRetryOptions(), _context)) {
    if (_retriesAttempted > 0) {
      int _backoffTime = Darabonba::getBackoffTime(runtime_.getRetryOptions(), _context);
      if (_backoffTime > 0) {
        Darabonba::sleep(_backoffTime);
      }
    }
    _retriesAttempted++;
    try {
      Darabonba::Http::Request request_ = Darabonba::Http::Request();
      // new model instance comment
      Test1 modelInstance = Test1(json({
        // test declare front comment
        {"test" , "test"},
        // test2 declare front comment
        {"test2" , "test2"}
      }).get<map<string, string>>());
      // number declare comment
      int32_t num = 123;
      // static function call comment
      Client::staticFunc();
      auto futureResp_ = Darabonba::Core::doAction(request_, runtime_);
      shared_ptr<Darabonba::Http::MCurlResponse> response_ = futureResp_.get();

      // static async function call
      Client::testFunc();
      // return comment
      return ;
    } catch (const Darabonba::DaraException& ex) {
      _lastExceptionPtr = std::current_exception();
      _context = Darabonba::Policy::RetryPolicyContext(json({
        {"retriesAttempted" , _retriesAttempted},
        {"exception" , ex},
      }));
      continue;
    }
  }

  std::rethrow_exception(_lastExceptionPtr);
}

std::future<void> Client::testAPICallable() {
  auto task = std::make_shared<std::packaged_task<void()>>(
    [this]() {
      this->testAPI();
    }
  );
  std::async(std::launch::async, [task]() { (*task)(); });
  return task->get_future();
}

void Client::testAPIAsync(TestAPIAsyncHandler handler) {
  std::async(std::launch::async, [this, handler = std::move(handler)]() {
    std::exception_ptr _asyncExceptionPtr = nullptr;
    try {
      this->testAPI();
    } catch (...) {
      _asyncExceptionPtr = std::current_exception();
    }
    handler(_asyncExceptionPtr);
  });
}

void Client::testAPI2() {
  Darabonba::RuntimeOptions runtime_(json({
    // runtime retry comment
    {"retry", true}
    }));

  std::exception_ptr _lastExceptionPtr;
  int _retriesAttempted = 0;
  Darabonba::Policy::RetryPolicyContext _context = json({
    {"retriesAttempted" , _retriesAttempted}
  });
  while (Darabonba::allowRetry(runtime_.getRetryOptions(), _context)) {
    if (_retriesAttempted > 0) {
      int _backoffTime = Darabonba::getBackoffTime(runtime_.getRetryOptions(), _context);
      if (_backoffTime > 0) {
        Darabonba::sleep(_backoffTime);
      }
    }
    _retriesAttempted++;
    try {
      Darabonba::Http::Request request_ = Darabonba::Http::Request();
      // new model instance comment
      Test3 modelInstance = Test3();
      // boolean declare comment
      bool bool = true;
      if (bool) {
        //empty if
      } else {
      }

      // api function call comment
      testAPI();
      auto futureResp_ = Darabonba::Core::doAction(request_, runtime_);
      shared_ptr<Darabonba::Http::MCurlResponse> response_ = futureResp_.get();

      // empty return comment
    } catch (const Darabonba::DaraException& ex) {
      _lastExceptionPtr = std::current_exception();
      _context = Darabonba::Policy::RetryPolicyContext(json({
        {"retriesAttempted" , _retriesAttempted},
        {"exception" , ex},
      }));
      continue;
    }
  }

  std::rethrow_exception(_lastExceptionPtr);
}

std::future<void> Client::testAPI2Callable() {
  auto task = std::make_shared<std::packaged_task<void()>>(
    [this]() {
      this->testAPI2();
    }
  );
  std::async(std::launch::async, [task]() { (*task)(); });
  return task->get_future();
}

void Client::testAPI2Async(TestAPI2AsyncHandler handler) {
  std::async(std::launch::async, [this, handler = std::move(handler)]() {
    std::exception_ptr _asyncExceptionPtr = nullptr;
    try {
      this->testAPI2();
    } catch (...) {
      _asyncExceptionPtr = std::current_exception();
    }
    handler(_asyncExceptionPtr);
  });
}

void Client::staticFunc() {
  vector<Darabonba::Json> a = vector<Darabonba::Json>();
}

/**
  testFunc
*/
void Client::testFunc() {
  // empty comment1
  // empty comment2
}
} // namespace Darabonba