import { useEffect, useRef } from 'react';
import { useBookingFlow } from './hooks/useBookingFlow';
import { IntroScreen } from './screens/IntroScreen';
import { StepBarbers } from './screens/StepBarbers';
import { StepReview } from './screens/StepReview';
import { StepSchedule } from './screens/StepSchedule';
import { StepServices } from './screens/StepServices';
import { StepSuccess } from './screens/StepSuccess';

function App() {
  const flow = useBookingFlow();
  const shellRef = useRef<HTMLElement>(null);
  const previousScreen = useRef(flow.screen);

  useEffect(() => {
    if (previousScreen.current === flow.screen) return;
    previousScreen.current = flow.screen;

    const heading = shellRef.current?.querySelector<HTMLElement>('h1');
    if (!heading) return;

    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }, [flow.screen]);

  let content;

  if (flow.screen === 'barbers') {
    content = (
      <StepBarbers
        barbers={flow.barbers}
        loading={flow.catalogLoading}
        error={flow.catalogError}
        selectedBarberId={flow.draft.barberId}
        supportUrl={flow.supportUrl}
        onBack={flow.goBack}
        onRetry={flow.retryCatalog}
        onSelect={flow.selectBarber}
      />
    );
  } else if (flow.screen === 'services' && flow.selectedBarber) {
    content = (
      <StepServices
        barber={flow.selectedBarber}
        canChangeBarber={flow.barbers.length > 1}
        services={flow.services}
        selectedServiceIds={flow.draft.serviceIds}
        loading={flow.catalogLoading}
        error={flow.catalogError}
        total={flow.total}
        totalDuration={flow.totalDuration}
        onBack={flow.goBack}
        onRetry={flow.retryCatalog}
        onChangeBarber={flow.goBack}
        onToggleService={flow.toggleService}
        onContinue={flow.continueFromServices}
      />
    );
  } else if (
    flow.screen === 'schedule' &&
    flow.selectedBarber &&
    flow.selectedServices.length > 0
  ) {
    content = (
      <StepSchedule
        barber={flow.selectedBarber}
        selectedServices={flow.selectedServices}
        serviceIds={flow.draft.serviceIds}
        date={flow.draft.date}
        time={flow.draft.time}
        totalDuration={flow.totalDuration}
        onBack={flow.goBack}
        onSelectDate={flow.selectDate}
        onSelectTime={flow.selectTime}
        onContinue={flow.continueFromSchedule}
      />
    );
  } else if (
    flow.screen === 'review' &&
    flow.selectedBarber &&
    flow.draft.date &&
    flow.draft.time
  ) {
    content = (
      <StepReview
        barber={flow.selectedBarber}
        services={flow.selectedServices}
        date={flow.draft.date}
        time={flow.draft.time}
        customerName={flow.draft.customerName}
        total={flow.total}
        confirmStatus={flow.confirmStatus}
        confirmError={flow.confirmError}
        onBack={flow.goBack}
        onNameChange={flow.setCustomerName}
        onConfirm={flow.confirmAppointment}
      />
    );
  } else if (
    flow.screen === 'success' &&
    flow.appointment &&
    flow.selectedBarber
  ) {
    content = (
      <StepSuccess
        appointment={flow.appointment}
        barber={flow.selectedBarber}
        services={flow.selectedServices}
        whatsappUrl={flow.confirmationUrl}
        onReset={flow.resetBooking}
      />
    );
  } else if (flow.screen === 'intro') {
    content = <IntroScreen onStart={flow.startBooking} supportUrl={flow.supportUrl} />;
  } else {
    content = <IntroScreen onStart={flow.startBooking} supportUrl={flow.supportUrl} />;
  }

  return (
    <div className="app-stage">
      <main className="app-shell" data-screen={flow.screen} ref={shellRef}>
        {content}
      </main>
    </div>
  );
}

export default App;
