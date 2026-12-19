import java.io.*;
import java.util.*;

public class Optimal {
    static int atMost(int[] nums, int k) {
        HashMap<Integer, Integer> cnt = new HashMap<>();
        int left = 0, res = 0;
        for (int right = 0; right < nums.length; right++) {
            cnt.merge(nums[right], 1, Integer::sum);
            while (cnt.size() > k) {
                int y = nums[left];
                cnt.put(y, cnt.get(y) - 1);
                if (cnt.get(y) == 0) cnt.remove(y);
                left++;
            }
            res += right - left + 1;
        }
        return res;
    }

    static int solve(int[] nums, int k) {
        if (k <= 0) return 0;
        return atMost(nums, k) - atMost(nums, k - 1);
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
            out.append(String.valueOf(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
