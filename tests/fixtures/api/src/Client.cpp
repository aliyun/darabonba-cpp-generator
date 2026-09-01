#include <darabonba/Core.hpp>
#include <darabonba/test.hpp>
#include <map>
#include <future>
#include <thread>
#include <memory>
#include <functional>
#include <exception>
#include <darabonba/policy/Retry.hpp>
#include <darabonba/Runtime.hpp>
#include <darabonba/Exception.hpp>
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
    {"host" , "www.test.com"},
    {"Cookie" , "test"}
  }).get<map<string, string>>());
  auto futureResp_ = Darabonba::Core::doAction(request_, runtime_);
  shared_ptr<Darabonba::Http::MCurlResponse> response_ = futureResp_.get();

  return ;
}

std::future<void> Client::helloCallable() {
  return std::async(std::launch::async, [this]() {
    this->hello();
  });
}

void Client::helloAsync(HelloAsyncHandler handler) {
  auto _asyncHandler = std::make_shared<HelloAsyncHandler>(std::move(handler));
  std::thread([this, _asyncHandler]() {
    std::exception_ptr _asyncExceptionPtr = nullptr;
    try {
      this->hello();
    } catch (...) {
      _asyncExceptionPtr = std::current_exception();
    }
    (*_asyncHandler)(_asyncExceptionPtr);
  }).detach();
}

void Client::helloRuntime() {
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
      request_.setMethod("GET");
      request_.setPathname("/");
      request_.setHeaders(json({
        {"host" , "www.test.com"},
        {"Cookie" , "test"}
      }).get<map<string, string>>());
      auto futureResp_ = Darabonba::Core::doAction(request_, runtime_);
      shared_ptr<Darabonba::Http::MCurlResponse> response_ = futureResp_.get();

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

std::future<void> Client::helloRuntimeCallable() {
  return std::async(std::launch::async, [this]() {
    this->helloRuntime();
  });
}

void Client::helloRuntimeAsync(HelloRuntimeAsyncHandler handler) {
  auto _asyncHandler = std::make_shared<HelloRuntimeAsyncHandler>(std::move(handler));
  std::thread([this, _asyncHandler]() {
    std::exception_ptr _asyncExceptionPtr = nullptr;
    try {
      this->helloRuntime();
    } catch (...) {
      _asyncExceptionPtr = std::current_exception();
    }
    (*_asyncHandler)(_asyncExceptionPtr);
  }).detach();
}

} // namespace Darabonba