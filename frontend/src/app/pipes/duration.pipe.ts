// duration.pipe.ts - Intelligente Formatierung
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'duration',
  standalone: true
})
export class DurationPipe implements PipeTransform {

  transform(totalMinutes: number | null | undefined): string {
    if (!totalMinutes && totalMinutes !== 0) return '';
    if (totalMinutes === 0) return '0 min';

    const days = Math.floor(totalMinutes / (24 * 60));
    const remainingAfterDays = totalMinutes % (24 * 60);
    const hours = Math.floor(remainingAfterDays / 60);
    const minutes = remainingAfterDays % 60;


    if (days > 0) {
      const parts = [];
      parts.push(`${days}d`);
      if (hours > 0) parts.push(`${hours}h`);
      if (minutes > 0) parts.push(`${minutes}m`);
      return parts.join(' ');
    }

    // Wenn Stunden vorhanden
    if (hours > 0) {
      if (minutes > 0) {
        return `${hours} h ${minutes} min`;
      }
      return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    }


    return `${minutes} ${minutes === 1 ? 'min' : 'mins'}`;
  }
}
