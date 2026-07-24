import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimezoneSelectComponent } from './timezone-select.component';

describe('TimezoneSelectComponent', () => {
  let component: TimezoneSelectComponent;
  let fixture: ComponentFixture<TimezoneSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimezoneSelectComponent],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();

    fixture = TestBed.createComponent(TimezoneSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Write the value model and flush the model -> view effect.
  function setValue(value: string | null): void {
    component.value.set(value);
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with UTC offset (+00:00)', () => {
    expect(component.currentOffset()).toBe('+00:00');
  });

  it('should navigate to next offset', () => {
    const initialOffset = component.currentOffset();
    component.nextOffset();
    expect(component.currentOffset()).not.toBe(initialOffset);
  });

  it('should navigate to previous offset', () => {
    // First go to a non-first offset
    component.nextOffset();
    component.nextOffset();
    const middleOffset = component.currentOffset();

    component.previousOffset();
    expect(component.currentOffset()).not.toBe(middleOffset);
  });

  it('should loop infinitely when navigating past first offset', () => {
    // Navigate to first offset (-12:00 or similar)
    const initialOffset = component.currentOffset();
    let previousOffset = initialOffset;
    let loopCount = 0;
    const maxIterations = 50;

    // Keep going backward until we loop back
    while (loopCount < maxIterations) {
      component.previousOffset();
      const currentOffset = component.currentOffset();
      loopCount++;

      // Check if we've looped (went from a negative offset to a positive one)
      if (previousOffset.startsWith('-') && currentOffset.startsWith('+') && currentOffset !== '+00:00') {
        // We've looped from the beginning to the end
        break;
      }
      previousOffset = currentOffset;
    }

    expect(loopCount).toBeLessThan(maxIterations);
  });

  it('should loop infinitely when navigating past last offset', () => {
    // Navigate forward until we loop back to a small offset
    let loopCount = 0;
    const maxIterations = 50;
    let previousOffset = component.currentOffset();

    while (loopCount < maxIterations) {
      component.nextOffset();
      const currentOffset = component.currentOffset();
      loopCount++;

      // Check if we've looped (went from +14 back to negative)
      if (previousOffset.startsWith('+') && previousOffset > '+10:00' && currentOffset.startsWith('-')) {
        break;
      }
      previousOffset = currentOffset;
    }

    expect(loopCount).toBeLessThan(maxIterations);
  });

  it('should filter timezones by current offset', () => {
    const timezones = component.filteredTimezones();
    expect(timezones.length).toBeGreaterThan(0);
    // UTC should be in +00:00
    expect(timezones).toContain('UTC');
  });

  describe('value model', () => {
    it('should apply a written value to the select and navigate to its offset', () => {
      setValue('America/New_York');
      expect(component.value()).toBe('America/New_York');
      expect(component.selectControl.value).toBe('America/New_York');
      expect(component.filteredTimezones()).toContain('America/New_York');
    });

    it('should emit valueChange when the user picks a timezone', () => {
      const spy = vi.fn();
      component.value.subscribe(spy);

      component.selectControl.setValue('Europe/Paris');
      expect(spy).toHaveBeenCalledWith('Europe/Paris');
    });

    it('should clear selection when navigating to offset that does not contain current value', () => {
      setValue('America/New_York');

      // Navigate away from its offset
      component.nextOffset();
      component.nextOffset();
      component.nextOffset();

      // Value should be cleared if not in new offset
      const currentTimezones = component.filteredTimezones();
      if (!currentTimezones.includes('America/New_York')) {
        expect(component.value()).toBeNull();
      }
    });
  });

  it('should disable navigation when disabled', () => {
    component.disabled = true;
    const initialOffset = component.currentOffset();

    component.nextOffset();
    expect(component.currentOffset()).toBe(initialOffset);

    component.previousOffset();
    expect(component.currentOffset()).toBe(initialOffset);
  });

  it('should disable and re-enable the inner select through the disabled input', () => {
    expect(component.disabled).toBe(false);
    component.disabled = true;
    expect(component.disabled).toBe(true);
    expect(component.selectControl.disabled).toBe(true);
    component.disabled = false;
    expect(component.disabled).toBe(false);
    expect(component.selectControl.enabled).toBe(true);
  });

  describe('Browser Timezone Detection', () => {
    it('should have browserTimezone property', () => {
      expect(component.browserTimezone).toBeTruthy();
      expect(typeof component.browserTimezone).toBe('string');
    });

    it('should detect browser timezone when detectBrowserTimezone is called', () => {
      component.detectBrowserTimezone();
      fixture.detectChanges();
      expect(component.value()).toBe(component.browserTimezone);
      expect(component.selectControl.value).toBe(component.browserTimezone);
    });

    it('should not detect browser timezone when disabled', () => {
      component.disabled = true;
      const initialValue = component.value();
      component.detectBrowserTimezone();
      fixture.detectChanges();
      expect(component.value()).toBe(initialValue);
    });

    it('should report isBrowserTimezone correctly', () => {
      expect(component.isBrowserTimezone()).toBe(false);

      component.detectBrowserTimezone();
      fixture.detectChanges();
      expect(component.isBrowserTimezone()).toBe(true);
    });
  });

  describe('MatFormFieldControl', () => {
    it('should have correct controlType', () => {
      expect(component.controlType).toBe('timezone-select');
    });

    it('should report empty correctly', () => {
      expect(component.empty).toBe(true);
      setValue('UTC');
      expect(component.empty).toBe(false);
    });

    it('should float label when focused or has value', () => {
      expect(component.shouldLabelFloat).toBe(false);

      setValue('UTC');
      expect(component.shouldLabelFloat).toBe(true);
    });

    it('should set describedByIds', () => {
      component.setDescribedByIds(['id1', 'id2']);
      expect(component.describedBy).toBe('id1 id2');
    });
  });

  describe('touch output', () => {
    it('should emit touch on container click', () => {
      const spy = vi.fn();
      component.touch.subscribe(spy);
      component.onContainerClick();
      expect(spy).toHaveBeenCalled();
    });
  });
});
