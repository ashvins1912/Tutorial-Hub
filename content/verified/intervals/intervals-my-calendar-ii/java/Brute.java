import java.io.*;
import java.util.*;

public class Brute {
    static class MyCalendarTwo {
        List<int[]> events = new ArrayList<>();

        boolean book(int start, int end) {
            if (start >= end) return true;
            for (int t = start; t < end; t++) {
                int cnt = 0;
                for (int[] ev : events) if (ev[0] <= t && t < ev[1]) cnt++;
                if (cnt >= 2) return false;
            }
            events.add(new int[]{start, end});
            return true;
        }
    }
    

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            MyCalendarTwo obj = new MyCalendarTwo();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "book": { res.add(String.valueOf(obj.book(Integer.parseInt(t[1]), Integer.parseInt(t[2])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
