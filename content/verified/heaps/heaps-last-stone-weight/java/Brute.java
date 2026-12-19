import java.io.*;
import java.util.*;

public class Brute {
    static int solve(int[] stones) {
        ArrayList<Integer> a = new ArrayList<>();
        for (int s : stones) a.add(s);
        while (a.size() > 1) {
            Collections.sort(a);
            int y = a.remove(a.size() - 1);
            int x = a.remove(a.size() - 1);
            if (y != x) a.add(y - x);
        }
        return a.isEmpty() ? 0 : a.get(0);
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(ints(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
